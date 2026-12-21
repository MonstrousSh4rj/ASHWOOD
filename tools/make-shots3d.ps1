# Convert ASHWOOD 3D screenshots (PNG from tools/shot3d.js) to README JPEGs.
# Usage: powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/make-shots3d.ps1
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $env:TEMP 'ashwood3d-shots'
$dst = Join-Path $root 'docs\shots3d'
New-Item -ItemType Directory -Force -Path $dst | Out-Null
$map = @{
  'z-lobby' = 'lobby'; 'z-torch' = 'torch'; 'z-eastwing' = 'eastwing'; 'z-greenhouse' = 'greenhouse';
  'z-hydro' = 'hydro'; 'z-chapel' = 'chapel'; 'z-sublevel' = 'sublevel';
  'z-plate' = 'plate'; 'z-valves' = 'valves'; 'z-bells' = 'bells'
}
foreach ($k in $map.Keys) {
  $in = Join-Path $src ($k + '.png')
  if (-not (Test-Path $in)) { Write-Host "missing $in"; continue }
  $img = [System.Drawing.Image]::FromFile($in)
  $bmp = New-Object System.Drawing.Bitmap 1280, 720
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($img, 0, 0, 1280, 720)
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
  $ep = New-Object System.Drawing.Imaging.EncoderParameters 1
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]86)
  $out = Join-Path $dst ($map[$k] + '.jpg')
  $bmp.Save($out, $codec, $ep)
  $g.Dispose(); $bmp.Dispose(); $img.Dispose()
  Write-Host ("wrote " + $out)
}
