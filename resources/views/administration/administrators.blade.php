@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Staff accounts</h1>
    <p>One admin account manages the CMS. Super admins manage the application. Society treasurers manage fines across all year levels and sections. Homeroom treasurers manage only their assigned year and section. Only super admins create staff accounts.</p>
    @if(session('success'))<p role="status">{{ session('success') }}</p>@endif
    @if($errors->any())<div role="alert" class="ccs-cms-error">{{ $errors->first() }}</div>@endif
    <form class="ccs-cms-search" method="get" action="{{ route('super-admin.accounts') }}" role="search"><input type="search" name="q" aria-label="Search staff accounts" placeholder="Name, email or role" value="{{ $search }}" maxlength="120"><button type="submit">Search</button></form>
    <div class="ccs-cms-table"><table role="table"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Access</th><th scope="col">Status</th></tr></thead><tbody>
    @forelse($administrators as $administrator)<tr><td data-label="Name">{{ $administrator->name }}</td><td data-label="Email">{{ $administrator->email }}</td><td data-label="Access">{{ match($administrator->role) { 'super_admin' => 'Super admin', 'society_treasurer' => 'Society treasurer', 'homeroom_treasurer' => 'Homeroom treasurer (Year '.$administrator->fines_year_level.' / '.$administrator->fines_section.')', default => 'CMS admin' } }}</td><td data-label="Status">{{ $administrator->active?'Active':'Inactive' }}</td></tr>@empty<tr><td colspan="4">No matching staff accounts.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Administrator pagination">@if($administrators->previousPageUrl())<a href="{{ $administrators->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $administrators->currentPage() }} of {{ $administrators->lastPage() }}</span>@if($administrators->nextPageUrl())<a href="{{ $administrators->nextPageUrl() }}">Next</a>@endif</nav>
    <h2>Create a staff account</h2>
    <form method="post" action="{{ $administrationRoute('utilities.administrator-accounts.store') }}" class="ccs-cms-form staff-create-form">@csrf
        <label>Name<input name="name" required maxlength="255" value="{{ old('name') }}" autocomplete="name"></label>
        <label>Email<input type="email" name="email" required maxlength="255" value="{{ old('email') }}" autocomplete="email"></label>
        <label>Access<select name="role" required><option value="super_admin" @selected(old('role') === 'super_admin')>Super admin — Laravel</option><option value="society_treasurer" @selected(old('role') === 'society_treasurer')>Society treasurer — all years and sections</option><option value="homeroom_treasurer" @selected(old('role') === 'homeroom_treasurer')>Homeroom treasurer — assigned section only</option>@unless($cmsAdminExists)<option value="admin">Admin — CMS (one account)</option>@endunless</select></label>
        <fieldset><legend>Homeroom assignment</legend>
            <p>Required only for a homeroom treasurer. Scope is the exact year and section stored on student profiles.</p>
            <label>Year level<select name="fines_year_level"><option value="">Select year</option>@foreach([1 => 'First year', 2 => 'Second year', 3 => 'Third year', 4 => 'Fourth year'] as $year => $label)<option value="{{ $year }}" @selected(old('fines_year_level') == $year)>{{ $label }}</option>@endforeach</select></label>
            <label>Section<input name="fines_section" maxlength="64" value="{{ old('fines_section') }}" placeholder="e.g. F1"></label>
        </fieldset>
        <label>Password<input type="password" name="password" required minlength="12" autocomplete="new-password"></label>
        <label>Confirm password<input type="password" name="password_confirmation" required minlength="12" autocomplete="new-password"></label>
        <p>Use at least 12 characters, uppercase and lowercase letters, and a number. Deliver access through the approved college channel.</p>
        <button type="submit">Create staff account</button>
    </form>
</section>

