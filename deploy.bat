@echo off
chcp 65001 >nul
echo ========================================
echo  AuFi Protocol DeFi - GitHub/Vercel 배포
echo ========================================
echo.

cd /d "c:\Users\SAMSUNG\project\Gold\defi-platform"

echo [1/4] Git 초기화...
if not exist ".git" git init
echo.

echo [2/4] GitHub 레포 설정...
git remote remove origin 2>nul
git remote add origin https://github.com/jaechulkim1973/gold-defi.git
echo.

echo [3/4] 커밋 및 푸시...
git add -A
git commit -m "AuFi Protocol: 금 상품권 DeFi 플랫폼"
git branch -M main
git push -u origin main --force
echo.

echo [4/4] 완료!
echo ========================================
echo  GitHub: https://github.com/jaechulkim1973/gold-defi
echo  먼저 GitHub에서 gold-defi 레포를 생성하세요!
echo  그 후 Vercel에서 Import 하세요.
echo ========================================
pause
