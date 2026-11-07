@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Audit log</h1><p>Read-only administrative and editorial change history.</p>
    <form class="ccs-cms-search" method="get" action="{{ route('super-admin.audit-log') }}" role="search"><input type="search" name="q" aria-label="Search audit log" placeholder="Action, actor or record" value="{{ $search }}" maxlength="120"><button type="submit">Search</button></form>
    <div class="ccs-cms-table"><table role="table"><thead><tr><th scope="col">Action</th><th scope="col">Actor</th><th scope="col">Record</th><th scope="col">Timestamp</th></tr></thead><tbody>
    @forelse($audits as $audit)<tr><td data-label="Action">{{ $audit->action }}</td><td data-label="Actor">{{ $audit->actor ?: 'System' }}</td><td data-label="Record">{{ $audit->subject_type }}<small>{{ (json_decode($audit->metadata ?? '{}', true)['entry_id'] ?? $audit->subject_id) }}</small></td><td data-label="Recorded">{{ $audit->created_at }}</td></tr>
    @empty<tr><td colspan="4">No changes recorded.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Audit pagination">@if($audits->previousPageUrl())<a href="{{ $audits->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $audits->currentPage() }} of {{ $audits->lastPage() }}</span>@if($audits->nextPageUrl())<a href="{{ $audits->nextPageUrl() }}">Next</a>@endif</nav>
</section>

