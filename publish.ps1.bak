param([switch]$SkipExport)
$ErrorActionPreference='Continue'
$php   = "C:\Users\omars\AppData\Roaming\Local\lightning-services\php-8.2.29+0\bin\win64\php.exe"
$ini   = "C:\Users\omars\AppData\Roaming\Local\run\KOjCMWTF8\conf\php"
$mysql = "C:\Users\omars\AppData\Roaming\Local\lightning-services\mysql-8.4.0+2\bin\win64\bin\mysql.exe"
$repo  = "C:\Users\omars\44xtools-static"
$stage = "C:\Users\omars\44xtools-export"
$log   = Join-Path $repo "publish.log"
$lock  = Join-Path $repo ".publish.lock"
function Log($m){ $l="[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $m"; Add-Content -Path $log -Value $l }
if(Test-Path $lock){ exit 0 }
New-Item -ItemType File -Path $lock -Force | Out-Null
try {
  if(-not $SkipExport){
    $reset=@'
<?php
require 'C:/Users/omars/Local Sites/10xtools/app/public/wp-load.php';
$o=get_option('simply-static');
$o['archive_start_time']=''; $o['archive_end_time']=''; $o['archive_name']=''; $o['archive_deploy_id']=''; $o['archive_status_messages']=array();
update_option('simply-static',$o);
'@
    $rstmp=Join-Path $env:TEMP 'ss-reset.php'; Set-Content -Path $rstmp -Value $reset -Encoding UTF8
    & $php -c $ini $rstmp 2>$null | Out-Null
    $cfg = @"
<?php
define('WP_USE_THEMES', false);
require 'C:/Users/omars/Local Sites/10xtools/app/public/wp-load.php';
\$o=get_option('simply-static');
\$o['delivery_method']='local_dir'; \$o['local_dir']='C:/Users/omars/44xtools-export';
\$o['destination_url_type']='relative'; \$o['relative_path']=''; \$o['destination_url']=''; \$o['force_replace_url']='1'; \$o['clear_directory_before_export']='1';
update_option('simply-static',\$o);
\$p=\Simply_Static\Plugin::instance(); if(!\$p->is_export_active()){ \$p->run_static_export(); echo "started"; }
"@
    $tmp=Join-Path $env:TEMP 'ss-publish.php'; Set-Content -Path $tmp -Value $cfg -Encoding UTF8
    & $php -c $ini $tmp 2>$null | Out-Null
    # drive the queue (CLI doesn't run WP cron reliably)
    $runner = @"
<?php
define('WP_USE_THEMES', false);
require 'C:/Users/omars/Local Sites/10xtools/app/public/wp-load.php';
\$p=\Simply_Static\Plugin::instance(); \$job=\$p->get_archive_creation_job();
\$r=new ReflectionObject(\$job); while(\$r && !\$r->hasProperty('identifier')){\$r=\$r->getParentClass();}
\$prop=\$r->getProperty('identifier'); \$prop->setAccessible(true); \$id=\$prop->getValue(\$job);
\$_REQUEST['nonce']=wp_create_nonce(\$id); \$job->maybe_handle();
echo \$p->is_export_active()?'active':'done';
"@
    $rtmp=Join-Path $env:TEMP 'ss-runner.php'; Set-Content -Path $rtmp -Value $runner -Encoding UTF8
    $deadline=(Get-Date).AddMinutes(120)
    while((Get-Date) -lt $deadline){
      try { Invoke-WebRequest -Uri 'http://10xtools.local/wp-cron.php?doing_wp_cron' -UseBasicParsing -TimeoutSec 30 | Out-Null } catch {}
      $state = (& $php -c $ini $rtmp 2>$null | Out-String).Trim()
      $end = & $mysql -u root -proot -h 127.0.0.1 -P 10010 local --batch --skip-column-names -e "SELECT option_value FROM wp_options WHERE option_name='simply-static';" 2>$null
      if($end -match 'archive_end_time";s:\d+:"[^"]+' -or $state -eq 'done'){ Log "export finished"; break }
      Start-Sleep -Seconds 10
    }
  }
  if(-not (Test-Path (Join-Path $stage 'index.html'))){ throw "export output missing at $stage" }
  $files=Get-ChildItem $stage -Recurse -File | Where-Object { $_.Extension -in '.html','.css','.js','.xml','.json','.txt','.webmanifest' }
  foreach($f in $files){ $c=[IO.File]::ReadAllText($f.FullName); $n=$c.Replace('http:\/\/10xtools.local','').Replace('https:\/\/10xtools.local','').Replace('http://10xtools.local','').Replace('https://10xtools.local',''); if($n -ne $c){ [IO.File]::WriteAllText($f.FullName,$n,[Text.Encoding]::UTF8) } }
  robocopy $stage $repo /MIR /XD .git /XF .DS_Store publish.log .publish.lock /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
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
