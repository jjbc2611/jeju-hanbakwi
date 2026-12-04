import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../auth/auth_service.dart';
import '../brand.dart';
import '../consent.dart';
import '../controllers/consent_controller.dart';
import '../theme.dart';
import '../widgets/consent_checklist.dart';
import '../widgets/login_prompt.dart';
import '../widgets/state_views.dart';
import 'my_trips/favorites_tab.dart';
import 'my_trips/trips_tab.dart';

/// 내 여행 화면: 로그인 전엔 안내와 개인정보 동의, 로그인 후엔 [찜한 곳 | 저장한 일정] 탭.
/// 로그인했지만 지금 판의 동의가 없으면(이전부터 쓰던 사람 · 처리방침이 바뀐 경우) 탭 대신 동의창을 보여 줍니다.
/// 두 탭의 내용은 `my_trips/` 폴더에 있습니다.
class MyTripsScreen extends StatefulWidget {
  const MyTripsScreen({super.key});

  @override
  State<MyTripsScreen> createState() => _MyTripsScreenState();
}

class _MyTripsScreenState extends State<MyTripsScreen> {
  ConsentController? _consent;
  late AuthService _auth;
  bool _wasLoggedIn = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_consent != null) return;
    final scope = AppScope.of(context);
    _auth = scope.auth;
    _consent = ConsentController(api: scope.api);
    _auth.addListener(_onAuth);
    _onAuth();
  }

  /// 로그인하면 서버에 동의 여부를 묻고, 로그아웃하면 앞사람의 상태를 지웁니다.
  void _onAuth() {
    final now = _auth.loggedIn;
    if (now && !_wasLoggedIn) _consent!.check();
    if (!now && _wasLoggedIn) _consent!.reset();
    _wasLoggedIn = now;
  }

  @override
  void dispose() {
    _auth.removeListener(_onAuth);
    _consent?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final consent = _consent!;
    return SafeArea(
      child: CenteredBody(
        maxWidth: 900,
        // 로그인·로그아웃 · 동의가 바뀌면 화면이 저절로 바뀝니다.
        child: ListenableBuilder(
          listenable: Listenable.merge([_auth, consent]),
          builder: (context, _) {
            if (!_auth.loggedIn) return _LoggedOutView(consent: consent);
            if (consent.needed) return _ConsentGateView(consent: consent);
            return const _LoggedInView();
          },
        ),
      ),
    );
  }
}

/// 로그인 전: 안내 문구, 개인정보 동의, "동의하고 구글로 로그인" 버튼.
class _LoggedOutView extends StatefulWidget {
  const _LoggedOutView({required this.consent});
  final ConsentController consent;

  @override
  State<_LoggedOutView> createState() => _LoggedOutViewState();
}

class _LoggedOutViewState extends State<_LoggedOutView> {
  List<String> _agreed = [];

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.luggage, size: 56, color: AppColors.primary),
            const SizedBox(height: 16),
            Text('내 여행', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            const Text(
              '로그인하면 마음에 든 곳을 찜하고,\nAI가 짜 준 일정을 저장해 둘 수 있어요.',
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.muted),
            ),
            const SizedBox(height: 20),
            if (auth.configured) ...[
              const Text(ConsentText.intro,
                  textAlign: TextAlign.center, style: TextStyle(color: AppColors.muted, fontSize: 13)),
              const SizedBox(height: 12),
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    ConsentChecklist(agreed: _agreed, onChanged: (next) => setState(() => _agreed = next)),
                    const SizedBox(height: 16),
                    FilledButton.icon(
                      // 필수 셋을 모두 골라야 켜집니다.
                      onPressed: allAgreed(_agreed)
                          ? () async {
                              // 구글에 다녀오는 동안 동의를 맡겨 두고, 로그인되면 컨트롤러가 서버에 보냅니다.
                              widget.consent.pending = _agreed;
                              try {
                                await auth.signInWithGoogle();
                              } catch (_) {
                                if (context.mounted) showSnack(context, '로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.');
                              }
                            }
                          : null,
                      icon: const Icon(Icons.login),
                      label: const Text(ConsentText.login),
                    ),
                  ],
                ),
              ),
            ] else
              // Supabase 설정 값이 비어 있는 수업 초반: 앱은 죽지 않고 안내만 보여 줍니다.
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(AppRadius.card),
                  border: Border.all(color: AppColors.line),
                ),
                child: const Text(Brand.loginNotReady, style: TextStyle(color: AppColors.muted)),
              ),
          ],
        ),
      ),
    );
  }
}

/// 로그인했지만 지금 판의 동의가 없을 때: 동의하면 탭으로, 동의하지 않으면 로그아웃.
class _ConsentGateView extends StatefulWidget {
  const _ConsentGateView({required this.consent});
  final ConsentController consent;

  @override
  State<_ConsentGateView> createState() => _ConsentGateViewState();
}

class _ConsentGateViewState extends State<_ConsentGateView> {
  List<String> _agreed = [];

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    final consent = widget.consent;
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(ConsentText.gateTitle, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 17)),
              const SizedBox(height: 4),
              const Text(ConsentText.gateIntro, style: TextStyle(color: AppColors.muted, fontSize: 13)),
              const SizedBox(height: 16),
              ConsentChecklist(agreed: _agreed, onChanged: (next) => setState(() => _agreed = next)),
              if (consent.error != null) ...[
                const SizedBox(height: 8),
                Text(consent.error!, style: const TextStyle(color: Colors.red)),
              ],
              const SizedBox(height: 16),
              FilledButton(
                onPressed: allAgreed(_agreed) && !consent.sending ? () => consent.send(_agreed) : null,
                child: Text(consent.sending ? '보내는 중…' : ConsentText.gateAgree),
              ),
              const SizedBox(height: 8),
              OutlinedButton(onPressed: auth.signOut, child: const Text(ConsentText.gateDecline)),
            ],
          ),
        ),
      ),
    );
  }
}

/// 로그인 후: 계정 줄 + 두 탭.
class _LoggedInView extends StatelessWidget {
  const _LoggedInView();

  @override
  Widget build(BuildContext context) {
    final auth = AppScope.of(context).auth;
    return DefaultTabController(
      length: 2,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 8, 0),
            child: Row(
              children: [
                const Icon(Icons.account_circle_outlined, color: AppColors.muted),
                const SizedBox(width: 8),
                Expanded(child: Text(auth.email ?? '', maxLines: 1, overflow: TextOverflow.ellipsis)),
                TextButton(onPressed: auth.signOut, child: const Text('로그아웃')),
              ],
            ),
          ),
          const TabBar(
            labelColor: AppColors.primary,
            indicatorColor: AppColors.primary,
            tabs: [
              Tab(text: '찜한 곳'),
              Tab(text: '저장한 일정'),
            ],
          ),
          const Expanded(child: TabBarView(children: [FavoritesTab(), TripsTab()])),
        ],
      ),
    );
  }
}
