@include('administration._styles')
<section class="ccs-cms" v-pre>
    <h1>Student directory</h1><p>Read-only student records from the application database.</p>
    <form method="get" action="{{ $administrationRoute('utilities.student-directory') }}" class="ccs-cms-search"><input type="search" name="q" aria-label="Search students" placeholder="Name or student number" value="{{ $search }}" maxlength="120"><button type="submit">Search</button></form>
    <div class="ccs-cms-table"><table><thead><tr><th>Student</th><th>Student number</th><th>Program / year / section</th><th>Status</th></tr></thead><tbody>
    @forelse($students as $student)<tr><td>{{ $student->name }}<small>{{ $student->email }}</small></td><td>{{ $student->student_number }}</td><td>{{ $student->program ?: 'Not assigned' }}<small>{{ $student->year_level ? 'Year '.$student->year_level : 'Year not assigned' }}</small><small>{{ $student->section }}</small></td><td>{{ $student->active ? 'Active' : 'Inactive' }}</td></tr>
    @empty<tr><td colspan="4">No student records found.</td></tr>@endforelse
    </tbody></table></div>
    <nav class="ccs-cms-nav" aria-label="Student pagination">@if($students->previousPageUrl())<a href="{{ $students->previousPageUrl() }}">Previous</a>@endif<span>Page {{ $students->currentPage() }} of {{ $students->lastPage() }}</span>@if($students->nextPageUrl())<a href="{{ $students->nextPageUrl() }}">Next</a>@endif</nav>
</section>

