<?php

namespace App\Http\Controllers;

use App\Domain\Fines\Fine;
use App\Http\Requests\ResetFinesRequest;
use App\Http\Requests\SaveFineRequest;
use App\Services\Fines\ResetFines;
use App\Services\Fines\SaveFine;

class CmsFineController
{
    public function reset(ResetFinesRequest $request, ResetFines $reset)
    {
        $batch = $reset->execute($request->user(), $request->validated());

        return redirect(cp_route('utilities.student-fines', ['view' => 'history', 'semester' => $batch->id]))
            ->with('success', 'Semester fines reset. '.$batch->fines_count.' records preserved in history.');
    }

    public function store(SaveFineRequest $request, SaveFine $save)
    {
        $save->execute($request->user(), $request->validated());

        return redirect(cp_route('utilities.student-fines'))->with('success', 'Fine recorded.');
    }

    public function update(SaveFineRequest $request, SaveFine $save, int $id)
    {
        $save->execute($request->user(), $request->validated(), Fine::findOrFail($id));

        return redirect(cp_route('utilities.student-fines'))->with('success', 'Fine updated.');
    }
}
