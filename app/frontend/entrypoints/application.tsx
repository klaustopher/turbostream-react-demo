import "@hotwired/turbo-rails";
import { mountComponent, initReactTurbo } from "../lib/react-turbo";
import WorkPackageCard from "../components/WorkPackageCard";

initReactTurbo();

document.addEventListener("turbo:load", () => {
  mountComponent("work-packages", WorkPackageCard);
});
