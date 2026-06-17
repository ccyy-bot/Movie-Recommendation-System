@echo off
REM ================================================
REM 电影推荐引擎 (Hadoop MapReduce) 构建 & 运行脚本
REM 需要: JDK 8+ 和 Maven
REM ================================================

set MVN_HOME=D:\maven\apache-maven-3.9.6
set JAVA_HOME=C:\Program Files\Java\jdk1.8.0_481

if not exist "%JAVA_HOME%\bin\java.exe" (
    echo === 未找到 JDK，使用系统默认 Java ===
    for /f "tokens=*" %%i in ('where java 2^>nul') do set JAVA_BIN=%%i
) else (
    set JAVA_BIN=%JAVA_HOME%\bin\java.exe
    set PATH=%JAVA_HOME%\bin;%PATH%
)

if not exist "%MVN_HOME%\bin\mvn.cmd" (
    echo === 未找到 Maven ===
    echo 请修改 MVN_HOME 指向 Maven 安装目录
    pause
    exit /b 1
)

set PATH=%MVN_HOME%\bin;%PATH%

echo =============================================
echo  电影推荐引擎 (Hadoop MapReduce) 构建
echo =============================================
echo.
echo JAVA_HOME = %JAVA_HOME%
echo MVN_HOME  = %MVN_HOME%
echo.

echo [1/2] 清理并编译...
call mvn clean compile -q 2>&1
if %ERRORLEVEL% neq 0 (
    echo 编译失败！请检查 JDK 版本 (需要 JDK 8+)
    pause
    exit /b 1
)
echo   编译成功

echo [2/2] 打包 JAR...
call mvn package -DskipTests -q 2>&1
if %ERRORLEVEL% neq 0 (
    echo 打包失败！
    pause
    exit /b 1
)
echo   打包成功

echo.
echo =============================================
echo  启动推荐引擎微服务 (端口 8080)
echo  按 Ctrl+C 停止
echo =============================================
echo.
echo   API 文档:
echo   GET  http://localhost:8080/rec/health    健康检查
echo   POST http://localhost:8080/rec/import    导入评分数据
echo   POST http://localhost:8080/rec/compute   运行 MapReduce
echo   GET  http://localhost:8080/rec/status    计算状态
echo.
java -jar target/recommendation-engine-1.0.0.jar
