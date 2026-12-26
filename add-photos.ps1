# Usage: .\add-photos.ps1 "C:\path\to\folder"
# Makes web-sized copies without metadata (including GPS). Originals are not changed.
param([Parameter(Mandatory)][string]$From)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$out = Join-Path $PSScriptRoot 'photos'
$listFile = Join-Path $PSScriptRoot 'photos.js'
$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$quality = New-Object Drawing.Imaging.EncoderParameters 1
$quality.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 88L
$rotations = @{ 2 = 'RotateNoneFlipX'; 3 = 'Rotate180FlipNone'; 4 = 'RotateNoneFlipY'; 5 = 'Rotate90FlipX'
                6 = 'Rotate90FlipNone'; 7 = 'Rotate270FlipX'; 8 = 'Rotate270FlipNone' }

function Save-Resized($image, [int]$longEdge, $path) {
    $scale = [Math]::Min(1.0, $longEdge / [Math]::Max($image.Width, $image.Height))
    $w = [Math]::Max(1, [int]($image.Width * $scale)); $h = [Math]::Max(1, [int]($image.Height * $scale))
    $copy = New-Object Drawing.Bitmap $w, $h
    $canvas = [Drawing.Graphics]::FromImage($copy)
    $edges = New-Object Drawing.Imaging.ImageAttributes
    try {
        $canvas.InterpolationMode = 'HighQualityBicubic'
        $canvas.PixelOffsetMode = 'HighQuality'
        $edges.SetWrapMode('TileFlipXY')
        $area = New-Object Drawing.Rectangle 0, 0, $w, $h
        $canvas.DrawImage($image, $area, 0, 0, $image.Width, $image.Height, 'Pixel', $edges)
        $copy.Save($path, $jpeg, $quality)
    } finally { $edges.Dispose(); $canvas.Dispose(); $copy.Dispose() }
    return @($w, $h)
}

# Existing entries keep their order and alt text; entries whose file is gone are dropped.
$json = (Get-Content $listFile -Raw -Encoding UTF8) -replace '^\s*const photos = ' -replace ';\s*$'
$photos = @()
foreach ($p in (ConvertFrom-Json $json)) { if (Test-Path (Join-Path $out $p.file)) { $photos += $p } }

$added = 0
foreach ($source in Get-ChildItem -LiteralPath $From -File | Where-Object Extension -in '.jpg', '.jpeg', '.png', '.tif', '.tiff') {
    $slug = ($source.BaseName.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
    $file = '{0}-{1}.jpg' -f $slug, (Get-FileHash -LiteralPath $source.FullName).Hash.Substring(0, 6).ToLower()
    if ($photos.file -contains $file) { continue }
    $image = New-Object Drawing.Bitmap $source.FullName, $true
    try {
        if ($image.PropertyIdList -contains 0x112) {
            $turn = $rotations[[int]$image.GetPropertyItem(0x112).Value[0]]
            if ($turn) { $image.RotateFlip($turn) }
        }
        $size = Save-Resized $image 2400 (Join-Path $out $file)
        $null = Save-Resized $image 1000 (Join-Path $out "small\$file")
    } finally { $image.Dispose() }
    $photos += [pscustomobject]@{ file = $file; width = $size[0]; height = $size[1]; alt = '' }
    $added++
}

$text = 'const photos = ' + (ConvertTo-Json -InputObject @($photos)) + ";`n"
[IO.File]::WriteAllText($listFile, $text)
"Added $added photo(s); the site now has $($photos.Count)."
