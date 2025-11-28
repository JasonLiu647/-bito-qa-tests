*** Settings ***
Documentation    限制與費用頁面的頁面對象模型 (Page Object Model)
Library          SeleniumLibrary
Library          String
Variables        ../../config/config.yaml


*** Variables ***
# 從 config.yaml 讀取配置
${FEES_PAGE_URL}    ${web['fees_page_url']}
${BROWSER}          ${web['browser']}
${TIMEOUT}          ${web['implicit_wait']}s
${PAGE_LOAD_WAIT}   ${web['page_load_wait']}s

# XPath 模板
${VIP_RANK_XPATH_TEMPLATE}            //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[1]/span
${TRADING_VOLUME_XPATH_TEMPLATE}      //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[2]/span
${RANK_CONDITION_XPATH_TEMPLATE}      //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[3]/span
${BITO_AMOUNT_XPATH_TEMPLATE}         //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[4]/span
${MAKER_TAKER_FEE_XPATH_TEMPLATE}     //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[5]/span
${MAKER_TAKER_BITO_FEE_XPATH_TEMPLATE}    //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[6]/span
${GRID_BOT_FEE_XPATH_TEMPLATE}        //*[@id="__next"]/div[1]/div[2]/div/div/div[2]/div[1]/div[2]/div/div[INDEX]/div[7]/span


*** Keywords ***
Open Limitations And Fees Page
    [Documentation]    開啟限制與費用頁面
    Open Browser    ${FEES_PAGE_URL}    ${BROWSER}
    Maximize Browser Window
    Wait Until Page Contains Element    xpath=//*[@id="__next"]    timeout=${TIMEOUT}
    Sleep    ${PAGE_LOAD_WAIT}    # 等待頁面完全載入（從 config 讀取）

Close Browser Window
    [Documentation]    關閉瀏覽器
    Close Browser

Get VIP Trading Volume From Page
    [Documentation]    從網頁取得指定 VIP 等級的前 30 天交易量數值
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${TRADING_VOLUME_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${volume_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁交易量: ${volume_text}
    RETURN    ${volume_text}

Get VIP BITO Amount From Page
    [Documentation]    從網頁取得指定 VIP 等級的前 1 天 BITO 持倉量數值
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${BITO_AMOUNT_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${bito_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁 BITO 持倉量: ${bito_text}
    RETURN    ${bito_text}

Get VIP Maker Taker Fee From Page
    [Documentation]    從網頁取得指定 VIP 等級的 Maker/Taker 手續費
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${MAKER_TAKER_FEE_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${fee_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁 Maker/Taker 手續費: ${fee_text}
    RETURN    ${fee_text}

Get VIP Maker Taker BITO Fee From Page
    [Documentation]    從網頁取得指定 VIP 等級的 Maker/Taker 手續費（BITO 折抵 20%）
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${MAKER_TAKER_BITO_FEE_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${fee_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁 Maker/Taker BITO 手續費: ${fee_text}
    RETURN    ${fee_text}

Get VIP Grid Bot Fee From Page
    [Documentation]    從網頁取得指定 VIP 等級的網格 Maker/Taker 手續費
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${GRID_BOT_FEE_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${fee_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁網格手續費: ${fee_text}
    RETURN    ${fee_text}

Get VIP Rank Label From Page
    [Documentation]    從網頁取得指定 VIP 等級的標籤（如 VIP0, VIP1）
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${VIP_RANK_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${rank_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁等級標籤: ${rank_text}
    RETURN    ${rank_text}

Get VIP Rank Condition From Page
    [Documentation]    從網頁取得指定 VIP 等級的條件關係（或/且）
    [Arguments]    ${vip_level}
    ${rank_index}=    Evaluate    ${vip_level} + 2
    ${rank_index_str}=    Convert To String    ${rank_index}
    ${xpath}=    Replace String    ${RANK_CONDITION_XPATH_TEMPLATE}    INDEX    ${rank_index_str}
    Wait Until Element Is Visible    xpath=${xpath}    timeout=${TIMEOUT}
    ${condition_text}=    Get Text    xpath=${xpath}
    Log    VIP${vip_level} 網頁條件關係: ${condition_text}
    RETURN    ${condition_text}
