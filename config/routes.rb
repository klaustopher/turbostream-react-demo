Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  post "work_packages/:id/toggle_status", to: "home#toggle_status", as: :toggle_work_package_status

  root "home#index"
end
