require "test_helper"

class HooksControllerTest < ActionDispatch::IntegrationTest
  test "should get execute" do
    get hooks_execute_url
    assert_response :success
  end
end
