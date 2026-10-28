@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Account settings</h1><p>Use at least 12 characters, mixed case, and a number.</p>
    @if(session('success'))<div class="ccs-cms-status" role="status">{{ session('success') }}</div>@endif
    <form class="ccs-cms-form" method="post" action="{{ $administrationRoute('utilities.account-security.password') }}">@csrf @method('PUT')
    <label>Current password<input type="password" name="current_password" autocomplete="current-password" required>@error('current_password')<span class="ccs-cms-error" role="alert">{{ $message }}</span>@enderror</label>
    <label>New password<input type="password" name="password" autocomplete="new-password" required>@error('password')<span class="ccs-cms-error" role="alert">{{ $message }}</span>@enderror</label>
    <label>Confirm new password<input type="password" name="password_confirmation" autocomplete="new-password" required></label>
    <button type="submit">Update password</button>
    </form>
</section>

