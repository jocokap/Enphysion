const mainVideo = new Plyr("#main-video");
new Plyr("#testimonial_1");
new Plyr("#testimonial_2");
new Plyr("#testimonial_3");
new Plyr("#testimonial_4");
new Plyr("#testimonial_5");
new Plyr("#testimonial_6");

// The menu bar stays solid white with the blue logo at all times, so the logo and
// links stay readable over the blue wave at the top of the homepage.
window.scrollTo({
   top: 0,
   behavior: "smooth",
});

document.addEventListener("DOMContentLoaded", function () {
   const readMoreButtons = document.querySelectorAll(".read-more");

   readMoreButtons.forEach((button) => {
      button.addEventListener("click", toggleReadMore);
   });

   function toggleReadMore() {
      const reviewContent = this.parentNode.previousElementSibling;
      const overflowContent = reviewContent.querySelector(".review-overflow");

      if (
         overflowContent.style.display === "none" ||
         overflowContent.style.display === ""
      ) {
         overflowContent.style.display = "inline";
         this.innerText = "Read Less";
      } else {
         overflowContent.style.display = "none";
         this.innerText = "Read More";
      }
   }
   setTimeout(function () {
      var popup = document.getElementById("popup");
      popup.classList.add("show-popup");
   }, 2000); // 3 seconds delay for popup to appear
});

function closePopup() {
   var popup = document.getElementById("popup");
   popup.classList.add("scale-down");
   setTimeout(() => {
      popup.style.display = "none";
   }, 1500);
}
setTimeout(() => {
   window.addEventListener("load", function () {
      // Get the iframe element
      var calendlyIframe = document.getElementById("calendlyIframe");

      // Set the actual src attribute after the page has loaded
      calendlyIframe.src =
         "https://calendly.com/enphysion/15min?embed_domain=www.enphysion.com&embed_type=Inline";
   });
}, 10);
