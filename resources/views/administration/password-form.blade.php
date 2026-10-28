<form class="ccs-cms-form" method="post" action="{{ $administrationRoute('utilities.account-security.password') }}">@csrf @method('PUT')
    <label>Current password<input type="password" name="current_password" autocomplete="current-password" required @error('current_password') aria-invalid="true" @enderror>@error('current_password')<span class="ccs-cms-error" role="alert">{{ $message }}</span>@enderror</label>
    <label>New password<input type="password" name="password" autocomplete="new-password" required @error('password') aria-invalid="true" @enderror>@error('password')<span class="ccs-cms-error" role="alert">{{ $message }}</span>@enderror</label>
    <label>Confirm new password<input type="password" name="password_confirmation" autocomplete="new-password" required @error('password_confirmation') aria-invalid="true" @enderror>@error('password_confirmation')<span class="ccs-cms-error" role="alert">{{ $message }}</span>@enderror</label>
    <div class="password-form-actions">@if($finesArea ?? false)<a href="{{ route('fines.settings') }}" data-close-dialog>Cancel</a>@endif<button type="submit">Update password</button></div>
</form>
