param([switch]$SkipExport)
$ErrorActionPreference='Continue'
$php   = "C:\Users\omars\AppData\Roaming\Local\lightning-services\php-8.2.29+0\bin\win64\php.exe"
$ini   = "C:\Users\omars\AppData\Roaming\Local\run\KOjCMWTF8\conf\php"
$mysql = "C:\Users\omars\AppData\Roaming\Local\lightning-services\mysql-8.4.0+2\bin\win64\bin\mysql.exe"
$repo  = "C:\Users\omars\44xtools-static"
$stage = "C:\Users\omars\44xtools-export"
$log   = Join-Path $repo "publish.log"
$lock  = Join-Path $repo ".publish.lock"
$site  = "http://10xtools.local"
function Log($m){ $l="[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $m"; Add-Content -Path $log -Value $l }

# Stale-lock recovery: a killed run could otherwise block publishing forever.
if(Test-Path $lock){
  $age = (Get-Date) - (Get-Item $lock).LastWriteTime
  if($age.TotalHours -lt 4){ exit 0 } else { Remove-Item $lock -Force -ErrorAction SilentlyContinue; Log "removed stale lock ($([int]$age.TotalMinutes) min)" }
}
New-Item -ItemType File -Path $lock -Force | Out-Null

# Starts a fresh export only when nothing is in progress; otherwise leaves the
# running archive alone so it can be resumed.
$start = @'
<?php
require 'C:/Users/omars/Local Sites/10xtools/app/public/wp-load.php';
$o = get_option('simply-static');
$o['delivery_method'] = 'local';
$o['local_dir'] = 'C:/Users/omars/44xtools-export';
$o['destination_url_type'] = 'relative';
$o['relative_path'] = '';
$o['destination_url'] = '';
$o['force_replace_url'] = '1';
$o['clear_directory_before_export'] = '1';
update_option('simply-static', $o);
$p = \Simply_Static\Plugin::instance();
if ( ! $p->is_export_active() ) {
    $job = $p->get_archive_creation_job();
    $job->delete_all();
    $o = get_option('simply-static');
    $o['archive_start_time'] = '';
    $o['archive_end_time'] = '';
    $o['archive_name'] = '';
    $o['archive_deploy_id'] = '';
    $o['archive_status_messages'] = array();
    $o['archive_task_list'] = array();
    update_option('simply-static', $o);
    $p->run_static_export();
    echo 'started';
} else {
    echo 'already-running';
}
'@

# Processes one background batch, then reports whether the archive finished.
$drive = @'
<?php
require 'C:/Users/omars/Local Sites/10xtools/app/public/wp-load.php';
$p = \Simply_Static\Plugin::instance();
$o = get_option('simply-static');
if ( empty($o['archive_end_time']) ) {
    $job = $p->get_archive_creation_job();
    $r = new ReflectionObject($job);
    while ( $r && ! $r->hasProperty('identifier') ) { $r = $r->getParentClass(); }
    $prop = $r->getProperty('identifier');
    $prop->setAccessible(true);
    $id = $prop->getValue($job);
    $_REQUEST['nonce'] = wp_create_nonce($id);
    $job->maybe_handle();
    $o = get_option('simply-static');
}
if ( ! empty($o['archive_end_time']) ) { echo 'finished'; }
else { echo $p->is_export_active() ? 'running' : 'idle'; }
'@

try {
  $finished = $false
  if(-not $SkipExport){
    $stmp = Join-Path $env:TEMP 'ss-start.php'; Set-Content -Path $stmp -Value $start -Encoding UTF8
    $rtmp = Join-Path $env:TEMP 'ss-drive.php'; Set-Content -Path $rtmp -Value $drive -Encoding UTF8

    $out = (& $php -c $ini $stmp 2>&1 | Out-String).Trim()
    Log "start: $out"

    $deadline = (Get-Date).AddMinutes(50)
    $restarts = 0
    while((Get-Date) -lt $deadline){
      try { Invoke-WebRequest -Uri "$site/wp-cron.php?doing_wp_cron" -UseBasicParsing -TimeoutSec 30 | Out-Null } catch {}
      for($i=0; $i -lt 3; $i++){
        $state = (& $php -c $ini $rtmp 2>$null | Out-String).Trim()
        if($state -eq 'finished'){ $finished = $true; break }
      }
      if($finished){ Log "export finished"; break }

      $o = & $mysql -u root -proot -h 127.0.0.1 -P 10010 local --batch --skip-column-names -e "SELECT option_value FROM wp_options WHERE option_name='simply-static';" 2>$null
      if($o -match 'archive_end_time";s:\d+:"[^"]+'){ $finished=$true; Log "export finished (db)"; break }
      if($state -eq 'idle'){ Log "export idle without finishing; leaving state for next run"; break }
      Start-Sleep -Seconds 3
    }
  } else {
    $finished = $true
  }

  if(-not $finished){
    Log "export still in progress; will resume on next run"
    exit 0
  }

  if(-not (Test-Path (Join-Path $stage 'index.html'))){ throw "export output missing at $stage" }

  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip = "C:\Users\omars\44xtools-deploy-$(Get-Date -Format 'yyyyMMdd-HHmm').zip"
  [IO.Compression.ZipFile]::CreateFromDirectory($stage, $zip, [IO.Compression.CompressionLevel]::Optimal, $false)
  Log "zip created: $zip"

  $files=Get-ChildItem $stage -Recurse -File | Where-Object { $_.Extension -in '.html','.css','.js','.xml','.json','.txt','.webmanifest' }
  foreach($f in $files){ $c=[IO.File]::ReadAllText($f.FullName); $n=$c.Replace('http:\/\/10xtools.local','').Replace('https:\/\/10xtools.local','').Replace('http://10xtools.local','').Replace('https://10xtools.local',''); if($n -ne $c){ [IO.File]::WriteAllText($f.FullName,$n,[Text.Encoding]::UTF8) } }

  $protect = @('.DS_Store','publish.log','.publish.lock','publish.ps1','publish.ps1.bak','.nojekyll','404.html','.gitignore')
  robocopy $stage $repo /MIR /XD .git /XF $protect /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
  if(-not (Test-Path (Join-Path $repo '.nojekyll'))){ New-Item -ItemType File -Path (Join-Path $repo '.nojekyll') -Force | Out-Null }
  if(-not (Test-Path (Join-Path $repo '404.html'))){ Set-Content -Path (Join-Path $repo '404.html') -Value "<!doctype html><meta charset='utf-8'><title>404</title><h1>Page not found</h1><p><a href='/'>Go to 44xtools</a></p>" -Encoding UTF8 }

  $strictUtf8 = [Text.UTF8Encoding]::new($false,$true)
  $textExt = '.html','.css','.js','.json','.xml','.txt','.webmanifest'
  Get-ChildItem $repo -Recurse -File | Where-Object { $_.Extension -in $textExt -and $_.FullName -notlike '*\.git\*' } | ForEach-Object {
    $bytes = [IO.File]::ReadAllBytes($_.FullName)
    try { $strictUtf8.GetString($bytes) | Out-Null }
    catch {
      $text = [Text.Encoding]::GetEncoding(1252).GetString($bytes)
      [IO.File]::WriteAllText($_.FullName,$text,[Text.UTF8Encoding]::new($false))
      Log "normalized encoding: $($_.FullName)"
    }
  }

  git -C $repo add -A
  $st = git -C $repo status --porcelain
  if([string]::IsNullOrWhiteSpace($st)){ Log "no changes"; exit 0 }
  git -C $repo commit -m "Auto publish $(Get-Date -Format 'yyyy-MM-dd HH:mm')" | Out-Null
  git -C $repo push origin main 2>&1 | Out-Null
  Log "pushed"
} catch { Log "error: $($_.Exception.Message)"; exit 1 }
finally { Remove-Item $lock -Force -ErrorAction SilentlyContinue }
