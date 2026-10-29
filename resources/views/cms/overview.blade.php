@include('cms._styles')
<section class="ccs-cms" v-pre>
    <h1>College overview</h1><p>Manage college content using the collections in the CMS navigation.</p>
    <div class="ccs-cms-grid">
        <div class="ccs-cms-card">Students<strong>{{ $students }}</strong></div>
        <div class="ccs-cms-card">Editorial entries<strong>{{ $entries }}</strong></div>
        <div class="ccs-cms-card">Drafts<strong>{{ $drafts }}</strong></div>
    </div>
    <h2>Student fines</h2>
    <div class="ccs-cms-grid">
        <div class="ccs-cms-card">Unpaid fines<strong>₱{{ number_format((float) $fines['unpaid_total'], 2) }}</strong></div>
        <div class="ccs-cms-card">Students with unpaid fines<strong>{{ $fines['unpaid_students'] }}</strong></div>
        <div class="ccs-cms-card">Collected<strong>₱{{ number_format((float) $fines['paid_total'], 2) }}</strong></div>
    </div>
    <nav class="ccs-cms-nav" aria-label="College administration">
        <a href="{{ cp_route('collections.entries.index', 'announcements') }}">Announcements</a>
        <a href="{{ cp_route('collections.entries.index', 'events') }}">Events</a>
        <a href="{{ cp_route('utilities.student-fines') }}">Student fines</a>
        <a href="{{ cp_route('utilities.student-directory') }}">Student directory</a><a href="{{ cp_route('utilities.student-approvals') }}">Student approvals ({{ $pending }})</a>
        @if(auth()->user()->isSuperAdministrator())<a href="{{ cp_route('utilities.academic-audit-log') }}">Audit log</a><a href="{{ cp_route('utilities.administrator-accounts') }}">Administrator accounts</a>@endif
        <a href="{{ cp_route('utilities.account-security') }}">Account settings</a>
    </nav>
    <h2>Recently updated content</h2>
    <div class="ccs-cms-table"><table><thead><tr><th>Title</th><th>Collection</th><th>State</th></tr></thead><tbody>
        @forelse($recent as $entry)<tr><td><a href="{{ $entry->editUrl() }}">{{ $entry->get('title') }}</a></td><td>{{ $entry->collection()->title() }}</td><td>{{ $entry->get('is_archived') ? 'Archived' : ($entry->published() ? 'Published / scheduled' : 'Draft') }}</td></tr>
        @empty<tr><td colspan="3">No content yet.</td></tr>@endforelse
    </tbody></table></div>
    <p>Student records remain in the application database. Grade entry and grade imports are not enabled.</p>
</section>
