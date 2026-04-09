class HomeController < ApplicationController
  def index
    session[:work_packages] ||= default_work_packages.to_json
    @work_packages_props = { workPackages: current_work_packages }
  end

  def toggle_status
    wps = current_work_packages
    wp = wps.find { |w| w["id"] == params[:id].to_i }

    if wp
      transitions = { "Open" => "In Progress", "In Progress" => "Closed", "Closed" => "Open" }
      wp["status"] = transitions.fetch(wp["status"], "Open")
    end

    session[:work_packages] = wps.to_json

    respond_to do |format|
      format.turbo_stream do
        render turbo_stream: turbo_stream.react_update_item(
          "work-packages",
          collection: "workPackages",
          id: wp["id"],
          status: wp["status"],
          subject: "Hello World"
        )
      end
    end
  end

  private

  def current_work_packages
    JSON.parse(session[:work_packages] || default_work_packages.to_json)
  end

  def default_work_packages
    [
      { id: 1, subject: "Set up CI pipeline", status: "In Progress", assignee: "Alice", priority: "high" },
      { id: 2, subject: "Write API documentation", status: "Open", assignee: "Bob", priority: "normal" },
      { id: 3, subject: "Refactor auth middleware", status: "Open", assignee: "Alice", priority: "normal" },
      { id: 4, subject: "Update dependencies", status: "Closed", assignee: "Carol", priority: "low" }
    ]
  end
end
