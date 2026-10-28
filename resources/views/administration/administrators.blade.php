@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Staff accounts</h1>
    <p>One admin account manages the CMS. Super admins manage the application. Fines staff manage student fines.</p>
    @if(session('success'))<p role="status">{{ session('success') }}</p>@endif
    @if($errors->any())<div role="alert" class="ccs-cms-error">{{ $errors->first() }}</div>@endif
    <div class="ccs-cms-table"><table><thead><tr><th>Name</th><th>Email</th><th>Access</th><th>Status</th></tr></thead><tbody>
    @foreach($administrators as $administrator)<tr><td>{{ $administrator->name }}</td><td>{{ $administrator->email }}</td><td>{{ match($administrator->role) { 'super_admin' => 'Super admin', 'fines' => 'Fines staff', default => 'CMS admin' } }}</td><td>{{ $administrator->active?'Active':'Inactive' }}</td></tr>@endforeach
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Administrator pagination">@if($administrators->previousPageUrl())<a href="{{ $administrators->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $administrators->currentPage() }} of {{ $administrators->lastPage() }}</span>@if($administrators->nextPageUrl())<a href="{{ $administrators->nextPageUrl() }}">Next</a>@endif</nav>
    <h2>Create a staff account</h2>
    <form method="post" action="{{ $administrationRoute('utilities.administrator-accounts.store') }}" class="ccs-cms-form">@csrf
        <label>Name<input name="name" required maxlength="255" value="{{ old('name') }}" autocomplete="name"></label>
        <label>Email<input type="email" name="email" required maxlength="255" value="{{ old('email') }}" autocomplete="email"></label>
        <label>Access<select name="role" required><option value="super_admin">Super admin — Laravel</option><option value="fines">Fines staff — Laravel</option>@unless($cmsAdminExists)<option value="admin">Admin — CMS (one account)</option>@endunless</select></label>
        <label>Password<input type="password" name="password" required minlength="12" autocomplete="new-password"></label>
        <label>Confirm password<input type="password" name="password_confirmation" required minlength="12" autocomplete="new-password"></label>
        <p>Use at least 12 characters, uppercase and lowercase letters, and a number. Deliver access through the approved college channel.</p>
        <button type="submit">Create staff account</button>
    </form>
</section>

