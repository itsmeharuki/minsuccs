<div class="fines-workspace">
    <section class="fines-intro"><div><p class="fines-eyebrow">{{ auth()->user()->finesRoleLabel() }}</p><h1>Account settings</h1><p>Manage your sign-in password.</p></div></section>
    @if(session('success'))<div class="fines-feedback" role="status">{{ session('success') }}</div>@endif
    <section class="fines-panel fines-account-card" aria-label="Your account">
        <div><p class="fines-eyebrow">Your account</p><h2>{{ auth()->user()->name }}</h2><p>{{ auth()->user()->email }}</p><span class="fine-badge fine-badge-paid">{{ auth()->user()->finesRoleLabel() }}</span></div>
        <a class="fines-primary-link" href="{{ route('fines.settings', ['password' => 1]) }}" data-open-dialog="password-dialog">Change password</a>
    </section>
    <dialog id="password-dialog" class="staff-modal staff-password-modal" aria-labelledby="password-modal-title" aria-describedby="password-modal-description" data-staff-dialog data-return-url="{{ route('fines.settings') }}" @if($errors->any() || request()->boolean('password')) open data-auto-open @endif>
        <div class="staff-modal-heading"><div><p class="fines-eyebrow">Account security</p><h2 id="password-modal-title">Change password</h2><p id="password-modal-description">Use at least 12 characters, mixed case, and a number.</p></div><a class="staff-modal-close" href="{{ route('fines.settings') }}" data-close-dialog aria-label="Close password form">×</a></div>
        <div class="staff-modal-body ccs-cms">
            @include('administration.password-form')
        </div>
    </dialog>
</div>
