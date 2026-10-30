@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Student approvals</h1>
    <p>Only email-verified registrations appear here. Check the student ID, name, year and section before approving.</p>
    @if(session('success'))<p role="status">{{ session('success') }}</p>@endif
    @if($errors->any())<div role="alert" class="ccs-cms-error">{{ $errors->first() }}</div>@endif
    <nav class="ccs-cms-nav" aria-label="Registration status">
        @foreach(['pending','approved','rejected'] as $value)<a href="{{ $administrationRoute('utilities.student-approvals',['status'=>$value]) }}" @if($status===$value) aria-current="page" @endif>{{ ucfirst($value) }}</a>@endforeach
    </nav>
    <form class="ccs-cms-search" method="get" action="{{ $administrationRoute('utilities.student-approvals') }}">
        <input type="hidden" name="status" value="{{ $status }}"><input type="search" name="q" aria-label="Search registrations" value="{{ $search }}" placeholder="Name or student ID" maxlength="120"><button type="submit">Search</button>
    </form>
    <div class="ccs-cms-table"><table role="table"><thead><tr><th scope="col">Student</th><th scope="col">Student ID</th><th scope="col">Year / section</th><th scope="col">{{ $status==='pending' ? 'Review' : 'Result' }}</th></tr></thead><tbody>
    @forelse($registrations as $registration)
        <tr><td data-label="Student">{{ $registration->name }}<small>{{ $registration->email }}</small></td><td data-label="Student ID">{{ $registration->student_number }}</td><td data-label="Year / section">Year {{ $registration->year_level }}<small>{{ $registration->section }}</small></td>
        <td data-label="Review">@if($status==='pending')
            <form method="post" action="{{ $administrationRoute('utilities.student-approvals.review',['id'=>$registration->id]) }}">@csrf<input type="hidden" name="decision" value="approved"><button type="submit">Approve {{ $registration->student_number }}</button></form>
            <details><summary>Reject registration</summary><form method="post" action="{{ $administrationRoute('utilities.student-approvals.review',['id'=>$registration->id]) }}">@csrf<input type="hidden" name="decision" value="rejected"><label>Reason<input name="reason" required maxlength="500"></label><button type="submit">Reject {{ $registration->student_number }}</button></form></details>
        @else {{ ucfirst($status) }}<small>{{ $registration->reviewed_at }}</small>@if($status==='rejected')<small>{{ $registration->rejection_reason }}</small>@endif @endif</td></tr>
    @empty<tr><td colspan="4">No {{ $status }} registrations.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Registration pagination">@if($registrations->previousPageUrl())<a href="{{ $registrations->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $registrations->currentPage() }} of {{ $registrations->lastPage() }}</span>@if($registrations->nextPageUrl())<a href="{{ $registrations->nextPageUrl() }}">Next</a>@endif</nav>
</section>

