class HooksController < ApplicationController
  def execute
    hook_name = params[:hook_name]

    if hook_name.present? && File.exist?("project/#{hook_name}")
      output = `project/#{hook_name}`
      render json: { status: 'success', output: output }
    else
      render json: { status: 'error', message: 'Hook not found.' }, status: 404
    end
  end
end