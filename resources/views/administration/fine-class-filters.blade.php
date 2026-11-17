@if(auth()->user()->role !== 'homeroom_treasurer')
<label class="fine-filter">Year level
    <select name="year_level" aria-label="Filter by year level"><option value="">All years</option>@foreach(range(1, 4) as $year)<option value="{{ $year }}" @selected(request('year_level') == $year)>Year {{ $year }}</option>@endforeach</select>
</label>
<label class="fine-filter">Section
    <select name="section" aria-label="Filter by section"><option value="">All sections</option>@foreach($fineSections as $classSection)<option value="{{ $classSection }}" @selected(request('section') === $classSection)>{{ $classSection }}</option>@endforeach</select>
</label>
@endif
