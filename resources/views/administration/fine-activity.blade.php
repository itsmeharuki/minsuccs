@include('administration._styles')
<section class="ccs-cms fine-activity" v-pre>
    <h1>Movement history</h1>
    <p>Read-only history of recorded fines, edits, payments, waivers, reopening and semester archiving. Times shown in Asia/Manila.</p>
    @if(auth()->user()->role === 'homeroom_treasurer')<p>Year {{ auth()->user()->fines_year_level }} · Section {{ auth()->user()->fines_section }} only.</p>@endif
    <nav class="ccs-cms-nav" aria-label="Fine periods"><a href="{{ $administrationRoute('utilities.student-fines') }}">Current fines</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'history']) }}">Previous semesters</a><a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'activity']) }}" aria-current="page">Movement history</a></nav>
    <form method="get" action="{{ $administrationRoute('utilities.student-fines') }}" class="ccs-cms-search">
        <input type="hidden" name="view" value="activity">
        <input type="search" name="q" aria-label="Search movement history" value="{{ $search }}" placeholder="Student name or student number" maxlength="120">
        @include('administration.fine-class-filters')
        <button type="submit">Filter history</button>
        <a href="{{ $administrationRoute('utilities.student-fines', ['view' => 'activity']) }}">Clear filters</a>
    </form>
    <p>Older entries may contain only amount and status; missing details were not recorded at the time.</p>
    <div class="fine-movements">
    @forelse($movements as $movement)
        @php
            $details = json_decode($movement->metadata, true) ?? [];
            $before = $details['before'] ?? [];
            $after = $details['after'] ?? [];
            $labels = ['student_id' => 'Student record ID', 'violation' => 'Violation', 'amount' => 'Amount (PHP)', 'issued_on' => 'Issued on', 'status' => 'Status', 'settled_on' => 'Settled on', 'reference' => 'Receipt / approval reference', 'notes' => 'Staff notes', 'fine_reset_id' => 'Semester archive ID'];
            $display = fn ($value) => $value === null || $value === '' ? '—' : (string) $value;
        @endphp
        <article class="fine-movement">
            <h2>{{ ['fine.created' => 'Fine recorded', 'fine.updated' => 'Fine updated', 'fine.archived' => 'Semester archived'][$movement->action] }} <small>Fine #{{ $movement->subject_id }} · Audit #{{ $movement->id }}</small></h2>
            <p>{{ $movement->student_name }} · {{ $movement->student_number }}</p>
            <p><strong>{{ $movement->actor_name ?? 'Former account' }}</strong>@if(isset($details['actor_role'])) · {{ ucwords(str_replace('_', ' ', $details['actor_role'])) }}@endif · {{ \Illuminate\Support\Carbon::parse($movement->created_at)->timezone('Asia/Manila')->format('M j, Y g:i:s A') }}</p>
            @if($after)
                <dl class="fine-changes">
                @foreach($after as $field => $value)
                    @if($movement->action === 'fine.created' || ($before[$field] ?? null) !== $value)
                    <div><dt>{{ $labels[$field] ?? $field }}</dt><dd>@if($movement->action !== 'fine.created')<span>{{ $display($before[$field] ?? null) }}</span> → @endif<strong>{{ $display($value) }}</strong></dd></div>
                    @endif
                @endforeach
                </dl>
                @if($movement->action === 'fine.updated' && $before === $after)<p>Saved without changing fine details.</p>@endif
                @if($movement->action === 'fine.archived')<p>{{ $details['academic_year'] }} / {{ $details['semester'] }}</p>@endif
            @else
                <p>Legacy entry · Amount: {{ $details['amount'] ?? 'Not recorded' }} · Status: {{ $details['previous_status'] ?? 'Not recorded' }} → {{ $details['status'] ?? 'Not recorded' }}</p>
            @endif
        </article>
    @empty
        <p>No movements match these filters.</p>
    @endforelse
    </div>
    <nav class="ccs-cms-nav" aria-label="Movement history pagination">@if($movements->previousPageUrl())<a href="{{ $movements->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $movements->currentPage() }} of {{ $movements->lastPage() }}</span>@if($movements->nextPageUrl())<a href="{{ $movements->nextPageUrl() }}">Next</a>@endif</nav>
</section>
