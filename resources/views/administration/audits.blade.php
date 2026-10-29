@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Audit log</h1><p>Read-only administrative and editorial change history.</p>
    <div class="ccs-cms-table"><table><thead><tr><th>Action</th><th>Actor</th><th>Record</th><th>Timestamp</th></tr></thead><tbody>
    @forelse($audits as $audit)<tr><td>{{ $audit->action }}</td><td>{{ $audit->actor ?: 'System' }}</td><td>{{ $audit->subject_type }}<small>{{ (json_decode($audit->metadata ?? '{}', true)['entry_id'] ?? $audit->subject_id) }}</small></td><td>{{ $audit->created_at }}</td></tr>
    @empty<tr><td colspan="4">No changes recorded.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Audit pagination">@if($audits->previousPageUrl())<a href="{{ $audits->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $audits->currentPage() }} of {{ $audits->lastPage() }}</span>@if($audits->nextPageUrl())<a href="{{ $audits->nextPageUrl() }}">Next</a>@endif</nav>
</section>

