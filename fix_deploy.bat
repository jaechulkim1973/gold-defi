@echo off
chcp 65001 >nul
echo.
echo ═══════════════════════════════════════
echo   AuFi DeFi - GitHub 강제 재배포
echo ═══════════════════════════════════════
echo.

cd /d "c:\Users\SAMSUNG\project\Gold\defi-platform"

echo [1] 기존 .git 삭제 후 새로 초기화...
rmdir /s /q ".git" 2>nul
git init
echo.

echo [2] Git 사용자 설정...
git config user.email "jaechulkim1973@github.com"
git config user.name "jaechulkim1973"
echo.

echo [3] Remote 설정...
git remote add origin https://github.com/jaechulkim1973/gold-defi.git
echo.

echo [4] 파일 확인...
echo    현재 디렉토리: %cd%
dir /b *.html *.css *.js *.json *.bat
echo.

echo [5] 전체 파일 추가 및 커밋...
git add .
git status
echo.
git commit -m "AuFi Protocol: 금 상품권 DeFi 플랫폼 - GoldSafe 연동"
echo.

echo [6] main 브랜치로 강제 푸시...
git branch -M main
git push -u origin main --force
echo.

echo ═══════════════════════════════════════
echo   완료!
echo   GitHub: https://github.com/jaechulkim1973/gold-defi
echo   Vercel: https://gold-defi.vercel.app
echo ═══════════════════════════════════════
pause
