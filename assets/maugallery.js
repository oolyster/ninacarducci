(function($) {
  $.fn.mauGallery = function(options) {
    var options = $.extend($.fn.mauGallery.defaults, options);
    var tagsCollection = [];
    return this.each(function() {
      $.fn.mauGallery.methods.createRowWrapper($(this));
      if (options.lightBox) {
        $.fn.mauGallery.methods.createLightBox(
          $(this),
          options.lightboxId,
          options.navigation
        );
      }
      $.fn.mauGallery.listeners(options);

      $(this)
        .children(".gallery-item")
        .each(function(index) {
          $.fn.mauGallery.methods.responsiveImageItem($(this));
          $.fn.mauGallery.methods.moveItemInRowWrapper($(this));
          $.fn.mauGallery.methods.wrapItemInColumn($(this), options.columns);
          var theTag = $(this).data("gallery-tag");
          if (
            options.showTags &&
            theTag !== undefined &&
            tagsCollection.indexOf(theTag) === -1
          ) {
            tagsCollection.push(theTag);
          }
        });

      if (options.showTags) {
        $.fn.mauGallery.methods.showItemTags(
          $(this),
          options.tagsPosition,
          tagsCollection
        );
      }

      $(this).fadeIn(500);
    });
  };
  $.fn.mauGallery.defaults = {
    columns: 3,
    lightBox: true,
    lightboxId: null,
    showTags: true,
    tagsPosition: "bottom",
    navigation: true
  };
  $.fn.mauGallery.listeners = function(options) {
    $(".gallery-item").on("click", function() {
      if (options.lightBox && $(this).prop("tagName") === "IMG") {
        $.fn.mauGallery.methods.openLightBox($(this), options.lightboxId);
      } else {
        return;
      }
    });

    // MODIF a11y (ajout) : clavier, Entrée ou Espace ouvre la photo sélectionnée
    $(".gallery-item").on("keydown", function(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        $(this).trigger("click");
      }
    });

    // MODIF a11y (ajout) : clavier, les flèches gauche et droite changent de photo dans la lightbox
    $(".gallery").on("keydown", ".modal", event => {
      if (event.key === "ArrowLeft") {
        $.fn.mauGallery.methods.prevImage();
      } else if (event.key === "ArrowRight") {
        $.fn.mauGallery.methods.nextImage();
      }
    });

    $(".gallery").on("click", ".nav-link", $.fn.mauGallery.methods.filterByTag);
    $(".gallery").on("click", ".mg-prev", () =>
      $.fn.mauGallery.methods.prevImage(options.lightboxId)
    );
    $(".gallery").on("click", ".mg-next", () =>
      $.fn.mauGallery.methods.nextImage(options.lightboxId)
    );
  };
  $.fn.mauGallery.methods = {
    createRowWrapper(element) {
      if (
        !element
          .children()
          .first()
          .hasClass("row")
      ) {
        element.append('<div class="gallery-items-row row"></div>');
      }
    },
    wrapItemInColumn(element, columns) {
      if (columns.constructor === Number) {
        element.wrap(
          `<div class='item-column mb-4 col-${Math.ceil(12 / columns)}'></div>`
        );
      } else if (columns.constructor === Object) {
        var columnClasses = "";
        if (columns.xs) {
          columnClasses += ` col-${Math.ceil(12 / columns.xs)}`;
        }
        if (columns.sm) {
          columnClasses += ` col-sm-${Math.ceil(12 / columns.sm)}`;
        }
        if (columns.md) {
          columnClasses += ` col-md-${Math.ceil(12 / columns.md)}`;
        }
        if (columns.lg) {
          columnClasses += ` col-lg-${Math.ceil(12 / columns.lg)}`;
        }
        if (columns.xl) {
          columnClasses += ` col-xl-${Math.ceil(12 / columns.xl)}`;
        }
        element.wrap(`<div class='item-column mb-4${columnClasses}'></div>`);
      } else {
        console.error(
          `Columns should be defined as numbers or objects. ${typeof columns} is not supported.`
        );
      }
    },
    moveItemInRowWrapper(element) {
      element.appendTo(".gallery-items-row");
    },
    responsiveImageItem(element) {
      if (element.prop("tagName") === "IMG") {
        element.addClass("img-fluid");
        // MODIF a11y (ajout) : la miniature devient un bouton (tabindex, role, aria-label)
        element.attr({
          tabindex: 0,
          role: "button",
          "aria-label": `Agrandir la photo : ${element.attr("alt")}`
        });
      }
    },
    openLightBox(element, lightboxId) {
      $(`#${lightboxId}`)
        .find(".lightboxImage")
        // MODIF a11y : l'alt de la photo agrandie suit la photo ouverte
        .attr({ src: element.attr("src"), alt: element.attr("alt") });
      // MODIF a11y (ajout) : à la fermeture, le focus revient sur la miniature ouverte
      $(`#${lightboxId}`)
        .one("hidden.bs.modal", () => element.trigger("focus"))
        .modal("toggle");
    },
    prevImage() {
      let activeImage = null;
      $("img.gallery-item").each(function() {
        if ($(this).attr("src") === $(".lightboxImage").attr("src")) {
          activeImage = $(this);
        }
      });
      // MODIF a11y : sélecteur sans « span », les filtres sont maintenant des boutons
      let activeTag = $(".tags-bar .active-tag").data("images-toggle");
      let imagesCollection = [];
      if (activeTag === "all") {
        $(".item-column").each(function() {
          if ($(this).children("img").length) {
            imagesCollection.push($(this).children("img"));
          }
        });
      } else {
        $(".item-column").each(function() {
          if (
            $(this)
              .children("img")
              .data("gallery-tag") === activeTag
          ) {
            imagesCollection.push($(this).children("img"));
          }
        });
      }
      let index = 0,
        next = null;

      $(imagesCollection).each(function(i) {
        if ($(activeImage).attr("src") === $(this).attr("src")) {
          index = i - 1;
        }
      });
      next =
        imagesCollection[index] ||
        imagesCollection[imagesCollection.length - 1];
      // MODIF a11y : l'alt est mis à jour avec la photo
      $(".lightboxImage").attr({
        src: $(next).attr("src"),
        alt: $(next).attr("alt")
      });
    },
    nextImage() {
      let activeImage = null;
      $("img.gallery-item").each(function() {
        if ($(this).attr("src") === $(".lightboxImage").attr("src")) {
          activeImage = $(this);
        }
      });
      // MODIF a11y : sélecteur sans « span », les filtres sont maintenant des boutons
      let activeTag = $(".tags-bar .active-tag").data("images-toggle");
      let imagesCollection = [];
      if (activeTag === "all") {
        $(".item-column").each(function() {
          if ($(this).children("img").length) {
            imagesCollection.push($(this).children("img"));
          }
        });
      } else {
        $(".item-column").each(function() {
          if (
            $(this)
              .children("img")
              .data("gallery-tag") === activeTag
          ) {
            imagesCollection.push($(this).children("img"));
          }
        });
      }
      let index = 0,
        next = null;

      $(imagesCollection).each(function(i) {
        if ($(activeImage).attr("src") === $(this).attr("src")) {
          index = i + 1;
        }
      });
      next = imagesCollection[index] || imagesCollection[0];
      // MODIF a11y : l'alt est mis à jour avec la photo
      $(".lightboxImage").attr({
        src: $(next).attr("src"),
        alt: $(next).attr("alt")
      });
    },
    // MODIF a11y : dialogue nommé ; boutons Fermer (ajout), précédent et suivant en vrais <button> (avant : div avec styles en ligne)
    createLightBox(gallery, lightboxId, navigation) {
      gallery.append(`<div class="modal fade" id="${
        lightboxId ? lightboxId : "galleryLightbox"
      }" tabindex="-1" role="dialog" aria-label="Photo agrandie" aria-hidden="true">
                <div class="modal-dialog modal-dialog-centered" role="document">
                    <div class="modal-content">
                        <div class="modal-body">
                            <button type="button" class="mg-button mg-close" data-bs-dismiss="modal" aria-label="Fermer">&times;</button>
                            ${
                              navigation
                                ? '<button type="button" class="mg-button mg-prev" aria-label="Photo précédente">&lt;</button>'
                                : ""
                            }
                            <img class="lightboxImage img-fluid" alt=""/>
                            ${
                              navigation
                                ? '<button type="button" class="mg-button mg-next" aria-label="Photo suivante">&gt;</button>'
                                : ""
                            }
                        </div>
                    </div>
                </div>
            </div>`);
    },
    // MODIF a11y : filtres en <button> avec aria-pressed (avant : span)
    showItemTags(gallery, position, tags) {
      var tagItems =
        '<li class="nav-item"><button type="button" class="nav-link active active-tag" aria-pressed="true" data-images-toggle="all">Tous</button></li>';
      $.each(tags, function(index, value) {
        tagItems += `<li class="nav-item active">
                <button type="button" class="nav-link" aria-pressed="false" data-images-toggle="${value}">${value}</button></li>`;
      });
      var tagsRow = `<ul class="my-4 tags-bar nav nav-pills">${tagItems}</ul>`;

      if (position === "bottom") {
        gallery.append(tagsRow);
      } else if (position === "top") {
        gallery.prepend(tagsRow);
      } else {
        console.error(`Unknown tags position: ${position}`);
      }
    },
    // MODIF a11y : aria-pressed mis à jour au clic
    filterByTag() {
      if ($(this).hasClass("active-tag")) {
        return;
      }
      $(".active.active-tag")
        .removeClass("active active-tag")
        .attr("aria-pressed", "false");
      $(this)
        .addClass("active-tag active")
        .attr("aria-pressed", "true");

      var tag = $(this).data("images-toggle");

      $(".gallery-item").each(function() {
        $(this)
          .parents(".item-column")
          .hide();
        if (tag === "all") {
          $(this)
            .parents(".item-column")
            .show(300);
        } else if ($(this).data("gallery-tag") === tag) {
          $(this)
            .parents(".item-column")
            .show(300);
        }
      });
    }
  };
})(jQuery);
