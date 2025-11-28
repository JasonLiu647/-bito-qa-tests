*** Settings ***
Documentation    BitoPro 限制與費用頁面自動化測試
...              驗證網頁顯示的數據與 API 回傳值是否一致
Library          ../libraries/LimitationsAndFeesAPI.py
Library          ../libraries/GoogleSheetsLogger.py
Library          ../libraries/SlackNotifier.py
Resource         ../resources/pages/limitations_fees_page.robot
Variables        ../config/config.yaml
Suite Setup      Setup Test Suite
Suite Teardown   Teardown Test Suite


*** Variables ***
# 從 config.yaml 讀取 VIP 等級範圍
${VIP_MIN}    ${vip_levels['min']}
${VIP_MAX}    ${vip_levels['max']}


*** Test Cases ***
測試案例1: 驗證前 30 天交易量數值正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的前 30 天交易量數值是否與 API 一致
    [Tags]    Trading_Volume    30_Days_Volume    Smoke
    Log    \n========== 測試案例1：驗證前 30 天交易量 ==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_volume}=    Get VIP Trading Volume    ${vip_level}
        ${web_volume}=    Get VIP Trading Volume From Page    ${vip_level}
        Log    \n[VIP${vip_level}] 前 30 天交易量比對:    console=yes
        Log    API 值: ${api_volume}    console=yes
        Log    網頁值: ${web_volume}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_volume}    ${api_volume}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例1    ${vip_level}    前 30 天交易量    ${api_volume}    ${web_volume}    ${status_text}
        Should Be Equal    ${web_volume}    ${api_volume}
        ...    msg=VIP${vip_level} 交易量不一致: 網頁=${web_volume}, API=${api_volume}
        Log    ✓ 驗證通過    console=yes
    END

測試案例2: 驗證前 1 天持倉量數值正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的前 1 天 BITO 持倉量數值是否與 API 一致
    [Tags]    BITO_Amount    1_Day_Holdings    Smoke
    Log    \n========== 測試案例2：驗證前 1 天持倉量 ==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_bito}=    Get VIP BITO Amount    ${vip_level}
        ${web_bito}=    Get VIP BITO Amount From Page    ${vip_level}
        Log    \n[VIP${vip_level}] 前 1 天持倉量比對:    console=yes
        Log    API 值: ${api_bito}    console=yes
        Log    網頁值: ${web_bito}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_bito}    ${api_bito}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例2    ${vip_level}    前 1 天持倉量    ${api_bito}    ${web_bito}    ${status_text}
        Should Be Equal    ${web_bito}    ${api_bito}
        ...    msg=VIP${vip_level} BITO 持倉量不一致: 網頁=${web_bito}, API=${api_bito}
        Log    ✓ 驗證通過    console=yes
    END

測試案例3: 驗證 Maker/Taker 手續費正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的 Maker/Taker 手續費是否與 API 一致
    [Tags]    Maker_Taker_Fee    Trading_Fee    Smoke
    Log    \n========== 測試案例3：驗證 Maker/Taker 手續費 ==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_fee}=    Get VIP Maker Taker Fee    ${vip_level}
        ${web_fee}=    Get VIP Maker Taker Fee From Page    ${vip_level}
        Log    \n[VIP${vip_level}] Maker/Taker 手續費比對:    console=yes
        Log    API 值: ${api_fee}    console=yes
        Log    網頁值: ${web_fee}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_fee}    ${api_fee}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例3    ${vip_level}    Maker/Taker 手續費    ${api_fee}    ${web_fee}    ${status_text}
        Should Be Equal    ${web_fee}    ${api_fee}
        ...    msg=VIP${vip_level} Maker/Taker 手續費不一致: 網頁=${web_fee}, API=${api_fee}
        Log    ✓ 驗證通過    console=yes
    END

測試案例4: 驗證 Maker/Taker 手續費（BITO 折抵 20%）正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的 Maker/Taker 手續費（BITO 折抵 20%）是否與 API 一致
    [Tags]    Maker_Taker_BITO_Fee    Trading_Fee    BITO_Discount    Smoke
    Log    \n========== 測試案例4：驗證 Maker/Taker 手續費（BITO 折抵 20%）==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_fee}=    Get VIP Maker Taker BITO Fee    ${vip_level}
        ${web_fee}=    Get VIP Maker Taker BITO Fee From Page    ${vip_level}
        Log    \n[VIP${vip_level}] Maker/Taker BITO 手續費比對:    console=yes
        Log    API 值: ${api_fee}    console=yes
        Log    網頁值: ${web_fee}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_fee}    ${api_fee}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例4    ${vip_level}    Maker/Taker BITO 手續費    ${api_fee}    ${web_fee}    ${status_text}
        Should Be Equal    ${web_fee}    ${api_fee}
        ...    msg=VIP${vip_level} Maker/Taker BITO 手續費不一致: 網頁=${web_fee}, API=${api_fee}
        Log    ✓ 驗證通過    console=yes
    END

測試案例5: 驗證網格 Maker/Taker 手續費正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的網格 Maker/Taker 手續費是否與 API 一致
    [Tags]    Grid_Bot_Fee    Trading_Fee    Grid_Trading    Smoke
    Log    \n========== 測試案例5：驗證網格 Maker/Taker 手續費 ==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_fee}=    Get VIP Grid Bot Fee    ${vip_level}
        ${web_fee}=    Get VIP Grid Bot Fee From Page    ${vip_level}
        Log    \n[VIP${vip_level}] 網格 Maker/Taker 手續費比對:    console=yes
        Log    API 值: ${api_fee}    console=yes
        Log    網頁值: ${web_fee}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_fee}    ${api_fee}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例5    ${vip_level}    網格 Maker/Taker 手續費    ${api_fee}    ${web_fee}    ${status_text}
        Should Be Equal    ${web_fee}    ${api_fee}
        ...    msg=VIP${vip_level} 網格手續費不一致: 網頁=${web_fee}, API=${api_fee}
        Log    ✓ 驗證通過    console=yes
    END

測試案例6: 驗證 VIP 等級標籤正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的等級標籤是否與 API 一致
    [Tags]    VIP_Rank    VIP_Label    Smoke
    Log    \n========== 測試案例6：驗證 VIP 等級標籤 ==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_label}=    Get VIP Rank Label    ${vip_level}
        ${web_label}=    Get VIP Rank Label From Page    ${vip_level}
        Log    \n[VIP${vip_level}] VIP 等級標籤比對:    console=yes
        Log    API 值: ${api_label}    console=yes
        Log    網頁值: ${web_label}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_label}    ${api_label}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例6    ${vip_level}    VIP 等級標籤    ${api_label}    ${web_label}    ${status_text}
        Should Be Equal    ${web_label}    ${api_label}
        ...    msg=VIP${vip_level} 等級標籤不一致: 網頁=${web_label}, API=${api_label}
        Log    ✓ 驗證通過    console=yes
    END

測試案例7: 驗證條件關係（或/且）正確 (VIP0~6)
    [Documentation]    驗證所有 VIP 等級 (0-6) 的條件關係（rankCondition）是否與 API 一致
    [Tags]    Rank_Condition    VIP_Condition    Smoke
    Log    \n========== 測試案例7：驗證條件關係（或/且）==========    console=yes
    ${vip_max_plus_one}=    Evaluate    ${VIP_MAX} + 1
    FOR    ${vip_level}    IN RANGE    ${VIP_MIN}    ${vip_max_plus_one}
        ${api_condition}=    Get VIP Rank Condition    ${vip_level}
        ${web_condition}=    Get VIP Rank Condition From Page    ${vip_level}
        Log    \n[VIP${vip_level}] 條件關係比對:    console=yes
        Log    API 值: ${api_condition}    console=yes
        Log    網頁值: ${web_condition}    console=yes
        ${status}=    Run Keyword And Return Status    Should Be Equal    ${web_condition}    ${api_condition}
        ${status_text}=    Set Variable If    ${status}    PASS    FAIL
        Record Test Result    測試案例7    ${vip_level}    條件關係    ${api_condition}    ${web_condition}    ${status_text}
        Should Be Equal    ${web_condition}    ${api_condition}
        ...    msg=VIP${vip_level} 條件關係不一致: 網頁=${web_condition}, API=${api_condition}
        Log    ✓ 驗證通過    console=yes
    END


*** Keywords ***
Setup Test Suite
    [Documentation]    測試套件初始化設定
    Log    開始執行 BitoPro 限制與費用測試
    Fetch Limitations And Fees
    Open Limitations And Fees Page

Teardown Test Suite
    [Documentation]    測試套件清理設定
    Close Browser Window
    Write Results To Sheets    # 將所有測試結果寫入 Google Sheets
    Send Slack Notification    # 發送測試結果通知到 Slack

Record Test Result
    [Documentation]    記錄測試結果到 Google Sheets 和 Slack
    [Arguments]    ${test_case}    ${vip_level}    ${field_name}    ${api_value}    ${web_value}    ${status}
    GoogleSheetsLogger.Add Test Result    ${test_case}    ${vip_level}    ${field_name}    ${api_value}    ${web_value}    ${status}
    SlackNotifier.Add Test Result    ${test_case}    ${vip_level}    ${field_name}    ${api_value}    ${web_value}    ${status}
