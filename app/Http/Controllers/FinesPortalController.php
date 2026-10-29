<?php

namespace App\Http\Controllers;

use App\Domain\Fines\Fine;
use App\Domain\Fines\FineReports;
use App\Http\Requests\SaveFineRequest;
use App\Services\Fines\SaveFine;
use Illuminate\Http\Request;
use Illuminate\View\View;

class FinesPortalController
{
    public function index(Request $request, FineReports $reports, string $section = 'fines'): View
    {
        $routes = [
            'utilities.student-fines' => 'fines.index',
            'utilities.student-fines.store' => 'fines.store',
            'utilities.student-fines.update' => 'fines.update',
            'utilities.account-security.password' => 'fines.password',
        ];

        return view('administration.page', ($section === 'fines' ? $reports->page($request) : []) + [
            'section' => $section,
            'area' => 'fines',
            'administrationRoute' => fn ($name, $parameters = []) => route($routes[$name], $parameters),
        ]);
    }

    public function save(SaveFineRequest $request, SaveFine $save, ?int $id = null)
    {
        $save->execute($request->user(), $request->validated(), $id ? Fine::findOrFail($id) : null);

        return redirect()->route('fines.index')->with('success', $id ? 'Fine updated.' : 'Fine recorded.');
    }
}
