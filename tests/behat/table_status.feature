@local @local_wunderbyte_table
Feature: Screen readers hear the result of filtering, sorting and searching a wunderbyte_table
  In order to know what happened after I changed the list
  As a screen reader user
  I need a status message with the number of records found (WCAG 4.1.3, MUSI-965 PDF 70)

  Background:
    Given the following "users" exist:
      | username | firstname | lastname |
      | user1    | Username  | 1        |
      | user2    | Username  | 2        |
      | user3    | Username  | 3        |
      | user4    | Username  | 4        |
      | user5    | Username  | 5        |
      | user6    | Username  | 6        |
      | user7    | Username  | 7        |
      | user8    | Username  | 8        |
      | user9    | Username  | 9        |
      | user10   | Username  | 10       |
      | user11   | Username  | 11       |
      | user12   | Username  | 12       |
      | user13   | Username  | 13       |
      | user14   | Username  | 14       |
      | user15   | Username  | 15       |
      | user16   | Username  | 16       |
      | user17   | Username  | 17       |
      | user18   | Username  | 18       |
      | user19   | Username  | 19       |
      | user20   | Username  | 20       |
      | user21   | Username  | 21       |
      | teacher1 | Teacher   | 1        |
    And the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And I change viewport size to "1600x3000"
    And I clean wbtable cache

  @javascript
  Scenario: WB_Table: a status message tells the result of sorting, searching and filtering
    Given I log in as "admin"
    When I visit "/local/wunderbyte_table/demo.php"
    And I follow "Demo table 1"
    And I wait until the page is ready
    # One polite live region per table. It stays silent on the first load.
    Then ".wbt-table-status[data-idstring][role='status'][aria-live='polite']" "css_element" should exist
    And "//div[contains(@class, 'wbt-table-status')][normalize-space(.) != '']" "xpath_element" should not exist
    # Sorting.
    And I set the field "selectsortcolumn-demotable_1" to "id"
    And "//div[contains(@class, 'wbt-table-status')][normalize-space(.) = '24 of 24 records found']" "xpath_element" should exist
    # Filtering.
    And I click on "[aria-controls^=\"wbtfiltermenu_username\"]" "css_element"
    And I set the field "admin" in the "[id^=\"id_collapse_username\"]" "css_element" to "checked"
    And "//div[contains(@class, 'wbt-table-status')][normalize-space(.) = '1 of 24 records found. 1 filter(s) on: Username']" "xpath_element" should exist
    And I set the field "admin" in the "[id^=\"id_collapse_username\"]" "css_element" to ""
    And "//div[contains(@class, 'wbt-table-status')][normalize-space(.) = '24 of 24 records found']" "xpath_element" should exist
    # Searching.
    And I set the field "search-demotable_1" to "teacher"
    And "//div[contains(@class, 'wbt-table-status')][starts-with(normalize-space(.), '1 of 24 records found. Search for')]" "xpath_element" should exist
    And I set the field "search-demotable_1" to "nobodyhasthisname"
    And "//div[contains(@class, 'wbt-table-status')][starts-with(normalize-space(.), '0 of 24 records found. Search for')]" "xpath_element" should exist
    And I clean wbtable cache

  @javascript
  Scenario: WB_Table: the filters are a named region, not an aside landmark (MUSI-965, PDF 67)
    Given I log in as "admin"
    When I visit "/local/wunderbyte_table/demo.php"
    And I follow "Demo table 1"
    And I wait until the page is ready
    Then "aside.wunderbyte_table_components[role='region'][aria-label='Filters']" "css_element" should exist
    And "//*[@role='main']//aside[contains(@class, 'wunderbyte_table_components')][not(@role)]" "xpath_element" should not exist
