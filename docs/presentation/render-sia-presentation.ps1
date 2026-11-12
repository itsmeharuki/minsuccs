param(
    [string]$Deck = (Join-Path $PSScriptRoot 'MinSU_CCS_SIA_Presentation.pptx'),
    [string]$OutputDirectory = (Join-Path $PSScriptRoot 'rendered')
)
$ErrorActionPreference = 'Stop'
$deckPath = (Resolve-Path -LiteralPath $Deck).Path
$renderPath = [System.IO.Path]::GetFullPath($OutputDirectory)
New-Item -ItemType Directory -Force -Path $renderPath | Out-Null
$pdfPath = [System.IO.Path]::ChangeExtension($deckPath, '.pdf')
$powerPoint = New-Object -ComObject PowerPoint.Application
$presentation = $null
function Get-ComProperty($Target, [string]$Name) {
    return ,$Target.GetType().InvokeMember($Name, [Reflection.BindingFlags]::GetProperty, $null, $Target, $null)
}
function Invoke-ComMethod($Target, [string]$Name, [object[]]$Arguments = @()) {
    try { return ,$Target.GetType().InvokeMember($Name, [Reflection.BindingFlags]::InvokeMethod, $null, $Target, $Arguments) }
    catch { throw "PowerPoint method $Name failed: $_" }
}
try {
    # Read-only, without opening a presentation window.
    $presentations = Get-ComProperty $powerPoint 'Presentations'
    $presentation = Invoke-ComMethod $presentations 'Open' @($deckPath, -1, 0, 0)
    Invoke-ComMethod $presentation 'SaveAs' @($pdfPath, 32)
    $slides = Get-ComProperty $presentation 'Slides'
    $count = Get-ComProperty $slides 'Count'
    [pscustomobject]@{Slides=$count;PDF=$pdfPath;Renders='Render exported PDF with the document tools for visual review.'} | ConvertTo-Json
} finally {
    if ($presentation) { try { Invoke-ComMethod $presentation 'Close' } catch { Write-Warning $_ }; [void][Runtime.InteropServices.Marshal]::ReleaseComObject($presentation) }
    if ($powerPoint) { try { Invoke-ComMethod $powerPoint 'Quit' } catch { Write-Warning $_ }; [void][Runtime.InteropServices.Marshal]::ReleaseComObject($powerPoint) }
}
