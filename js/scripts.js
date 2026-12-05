'use strict';

document.addEventListener('DOMContentLoaded', () => {
   const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

   document.querySelectorAll(".marquee-slider").forEach((slider) => {
      const track = slider.querySelector(".marquee-track");
      const group = slider.querySelector(".marquee-group");

      if (!track || !group) return;

      const speed = 40; // Pixels per second
      const direction = slider.dataset.direction === "right" ? 1 : -1;

      let position = 0;
      let groupWidth = 0;
      let lastTime = null;
      let activePointer = null;
      let lastPointerX = 0;
      let hovered = false;
      let focused = false;

      // Keep the track between -groupWidth and 0 for a seamless loop.
      function wrap(value) {
         if (!groupWidth) return 0;
         return ((value % groupWidth) + groupWidth) % groupWidth - groupWidth;
      }

      function render() {
         track.style.transform = `translateX(${position}px)`;
      }

      function measure() {
         groupWidth = group.getBoundingClientRect().width;
         position = wrap(position);
         render();
      }

      function frame(time) {
         if (lastTime !== null) {
            // Cap elapsed time to prevent a large jump after a tab is hidden.
            const elapsed = Math.min((time - lastTime) / 1000, 0.05);

            if (
               groupWidth &&
               !hovered &&
               !focused &&
               activePointer === null &&
               !reducedMotion.matches
            ) {
               position = wrap(position + direction * speed * elapsed);
               render();
            }
         }

         lastTime = time;
         requestAnimationFrame(frame);
      }

      slider.addEventListener("pointerenter", (event) => {
         // Touch devices can synthesize pointerenter before pointerdown.
         if (event.pointerType !== "touch") hovered = true;
      });

      slider.addEventListener("pointerleave", (event) => {
         if (event.pointerType !== "touch") hovered = false;
      });

      slider.addEventListener("focusin", () => {
         focused = true;
      });

      slider.addEventListener("focusout", () => {
         focused = false;
      });

      slider.addEventListener("pointerdown", (event) => {
         if (activePointer !== null) return;
         if (event.pointerType === "mouse" && event.button !== 0) return;

         activePointer = event.pointerId;
         lastPointerX = event.clientX;
         slider.classList.add("is-dragging");
         slider.setPointerCapture(event.pointerId);
      });

      slider.addEventListener("pointermove", (event) => {
         if (event.pointerId !== activePointer) return;

         const deltaX = event.clientX - lastPointerX;
         lastPointerX = event.clientX;
         position = wrap(position + deltaX);
         render();
      });

      function endDrag(event) {
         if (event.pointerId !== activePointer) return;

         activePointer = null;
         slider.classList.remove("is-dragging");

         if (slider.hasPointerCapture(event.pointerId)) {
            slider.releasePointerCapture(event.pointerId);
         }
      }

      slider.addEventListener("pointerup", endDrag);
      slider.addEventListener("pointercancel", endDrag);
      slider.addEventListener("lostpointercapture", endDrag);

      slider.addEventListener("keydown", (event) => {
         const step = 50;

         if (event.key === "ArrowLeft") {
            position = wrap(position + step);
         } else if (event.key === "ArrowRight") {
            position = wrap(position - step);
         } else {
            return;
         }

         event.preventDefault();
         render();
      });

      // Recalculate if responsive styles change the group width.
      const resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(group);

      measure();
      requestAnimationFrame(frame);
   });
});