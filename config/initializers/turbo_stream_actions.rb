ActiveSupport.on_load :turbo_streams_tag_builder do
  def react_update(target, **attrs)
    turbo_stream_action_tag "react_update", target: target, **attrs
  end

  def react_update_item(target, collection:, id:, **attrs)
    turbo_stream_action_tag "react_update_item", target: target, collection: collection, "item-id": id, **attrs
  end
end
