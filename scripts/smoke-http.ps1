param([string]$BaseUrl = 'http://localhost:8000')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
$handler = New-Object System.Net.Http.HttpClientHandler
$handler.AllowAutoRedirect = $false
$client = New-Object System.Net.Http.HttpClient($handler)
$client.Timeout = [TimeSpan]::FromSeconds(20)
$checks = @()
foreach ($path in @('/up','/','/about','/skills','/projects','/projects/prestige-exotic-car-rental','/certifications','/education','/experience','/achievements','/services','/resume','/blog','/contact')) {
    $checks += @{Path=$path;Status=200;Method='GET';Json=$false}
}
foreach ($path in @('/admin/content/experience','/admin/content/achievements','/admin/content/services','/admin/content/resume','/admin/content/blog','/admin/content/settings','/admin/media','/admin/inquiries','/admin/statistics')) {
    $checks += @{Path=$path;Status=401;Method='GET';Json=$true}
}
foreach ($path in @('/dashboard','/dashboard/projects','/dashboard/blog','/dashboard/media')) { $checks += @{Path=$path;Status=302;Method='GET';Json=$false} }
$checks += @{Path='/register';Status=404;Method='GET';Json=$true}
$checks += @{Path='/blog/this-slug-must-not-exist-portfolio-test';Status=404;Method='GET';Json=$true}
$checks += @{Path='/media/invalid-id';Status=404;Method='GET';Json=$true}
$checks += @{Path='/contact/inquiries';Status=419;Method='POST';Json=$true}
$failed=0
try {
    foreach ($check in $checks) {
        $method = New-Object System.Net.Http.HttpMethod($check.Method)
        $request = New-Object System.Net.Http.HttpRequestMessage($method,($BaseUrl.TrimEnd('/') + $check.Path))
        if ($check.Json) { $request.Headers.Accept.ParseAdd('application/json') }
        if ($check.Method -eq 'POST') { $request.Content = New-Object System.Net.Http.StringContent('{}',[System.Text.Encoding]::UTF8,'application/json') }
        try {
            $response = $client.SendAsync($request).GetAwaiter().GetResult()
            $actual = [int]$response.StatusCode
            if ($actual -eq $check.Status) { Write-Host "PASS $($check.Method) $($check.Path) $actual" -ForegroundColor Green }
            else { Write-Host "FAIL $($check.Method) $($check.Path): $actual (expected $($check.Status))" -ForegroundColor Red; $failed++ }
            $response.Dispose()
        } catch { Write-Host "FAIL $($check.Path): $($_.Exception.Message)" -ForegroundColor Red; $failed++ }
        finally { $request.Dispose() }
    }
} finally { $client.Dispose(); $handler.Dispose() }
Write-Host "$($checks.Count-$failed)/$($checks.Count) HTTP checks passed."
if ($failed -gt 0) { exit 1 }
