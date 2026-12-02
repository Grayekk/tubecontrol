# Wysyła aktualną wersję wtyczki na GitHub.
# Użycie: kliknij dwukrotnie aktualizuj.bat (albo uruchom: .\aktualizuj.ps1 "opis zmian")
param([string]$Opis = "")

Set-Location -Path $PSScriptRoot
$ErrorActionPreference = "Stop"

$zmiany = git status --porcelain
if (-not $zmiany) {
    Write-Host "Brak zmian - na GitHubie jest juz najnowsza wersja." -ForegroundColor Green
    exit 0
}

Write-Host "Zmienione pliki:" -ForegroundColor Cyan
git status --short

$wersja = (Get-Content manifest.json -Raw | ConvertFrom-Json).version
if (-not $Opis) {
    $Opis = Read-Host "Opisz krotko zmiany (Enter = 'Aktualizacja v$wersja')"
}
if (-not $Opis) { $Opis = "Aktualizacja v$wersja" }

git add -A
git commit -m $Opis
git pull --rebase --quiet
git push

Write-Host ""
Write-Host "Gotowe! Wtyczka v$wersja jest na GitHubie." -ForegroundColor Green
Write-Host "Jesli w manifest.json podbito numer wersji, za chwile pojawi sie nowe wydanie z paczka .zip."
