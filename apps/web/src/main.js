import "./main.css";

const app = document.getElementById("app");
const API_PORTS = Array.from({ length: 20 }, (_, index) => 3000 + index);

const fetchProducts = async () => {
  for (const port of API_PORTS) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/products`);

      if (!response.ok) {
        continue;
      }

      const products = await response.json();

      if (Array.isArray(products) && products.length > 0) {
        return { products, apiBase: `http://127.0.0.1:${port}` };
      }
    } catch {}
  }

  throw new Error("API is not running");
};

const renderCard = (product) => `
	<div class="card ${product.colorClass}" data-id="${product.id}">
		<div class="border"></div>
		<img src="${product.coverIMG}" alt="${product.name}" />
		<h1>${product.name}</h1>
	</div>
`;

const renderPage = (products) => {
  app.innerHTML = `
		<div class="container">
			<div class="card-column column-0">
				${products
          .filter((product) => product.column === 0)
          .map(renderCard)
          .join("")}
			</div>
			<div class="card-column column-1">
				${products
          .filter((product) => product.column === 1)
          .map(renderCard)
          .join("")}
			</div>
		</div>
		<div id="cover" class="cover"></div>
		<div id="open-content" class="open-content">
			<a href="#" id="close-content" class="close-content" aria-label="Close content">
				<span class="x-1"></span><span class="x-2"></span>
			</a>
			<img id="open-content-image" src="" alt="" />
			<div class="text" id="open-content-text"></div>
		</div>
	`;
};

const start = async () => {
  try {
    const { products, apiBase } = await fetchProducts();
    const normalizedProducts = products.map((product) => ({
      ...product,
      coverIMG: product.coverIMG.startsWith("http")
        ? product.coverIMG
        : `${apiBase}${product.coverIMG}`,
    }));

    renderPage(normalizedProducts);
    bindInteractions(normalizedProducts);
  } catch {
    app.innerHTML = `
			<div class="status">
				<h1>API topilmadi</h1>
				<p><code>pnpm dev</code> ni ishga tushiring va sahifani yangilang.</p>
			</div>
		`;
  }
};

const bindInteractions = (products) => {
  const cards = [...document.querySelectorAll(".card")];
  const cover = document.getElementById("cover");
  const openContent = document.getElementById("open-content");
  const openContentText = document.getElementById("open-content-text");
  const openContentImage = document.getElementById("open-content-image");
  const closeContent = document.getElementById("close-content");

  let currentCard = null;
  let pageIsOpen = false;
  let windowWidth = window.innerWidth;
  let windowHeight = window.innerHeight;

  const setCoverPosition = (cardPosition) => {
    cover.style.left = `${cardPosition.left}px`;
    cover.style.top = `${cardPosition.top}px`;
    cover.style.width = `${cardPosition.width}px`;
    cover.style.height = `${cardPosition.height}px`;
  };

  const scaleCoverToFillWindow = (cardPosition) => {
    const scaleX = windowWidth / cardPosition.width;
    const scaleY = windowHeight / cardPosition.height;
    const offsetX =
      (windowWidth / 2 - cardPosition.width / 2 - cardPosition.left) / scaleX;
    const offsetY =
      (windowHeight / 2 - cardPosition.height / 2 - cardPosition.top) / scaleY;

    cover.style.transform = `scaleX(${scaleX}) scaleY(${scaleY}) translate3d(${offsetX}px, ${offsetY}px, 0px)`;
  };

  const animateOutCard = (card, delay) => {
    window.setTimeout(() => {
      card.classList.add("out");
    }, delay);
  };

  const animateInCard = (card, delay) => {
    window.setTimeout(() => {
      card.classList.remove("out");
    }, delay);
  };

  const animateOtherCards = (activeCard, out) => {
    let delay = 100;

    for (const card of cards) {
      if (card === activeCard) {
        continue;
      }

      if (out) {
        animateOutCard(card, delay);
      } else {
        animateInCard(card, delay);
      }

      delay += 100;
    }
  };

  const resize = () => {
    windowWidth = window.innerWidth;
    windowHeight = window.innerHeight;

    if (pageIsOpen && currentCard) {
      const cardPosition = currentCard.getBoundingClientRect();
      setCoverPosition(cardPosition);
      scaleCoverToFillWindow(cardPosition);
    }
  };

  const animateCoverUp = (card, product) => {
    const cardPosition = card.getBoundingClientRect();
    const cardStyle = getComputedStyle(card);

    setCoverPosition(cardPosition);
    cover.style.backgroundColor = cardStyle.backgroundColor;
    scaleCoverToFillWindow(cardPosition);

    openContentText.innerHTML = `
			<h1>${product.name}</h1>
			${product.description.map((paragraph) => `<p>${paragraph}</p>`).join("")}
		`;
    openContentImage.src = product.coverIMG;
    openContentImage.alt = product.name;

    window.setTimeout(() => {
      window.scrollTo(0, 0);
      pageIsOpen = true;
    }, 300);
  };

  const animateCoverBack = () => {
    if (!currentCard) {
      return;
    }

    const cardPosition = currentCard.getBoundingClientRect();

    setCoverPosition(cardPosition);
    scaleCoverToFillWindow(cardPosition);
    cover.style.transform = "scaleX(1) scaleY(1) translate3d(0px, 0px, 0px)";

    window.setTimeout(() => {
      openContentText.innerHTML = "";
      openContentImage.src = "";
      openContentImage.alt = "";
      cover.style.width = "0px";
      cover.style.height = "0px";
      currentCard.classList.remove("clicked");
      pageIsOpen = false;
    }, 301);
  };

  const onCloseClick = (event) => {
    event.preventDefault();
    openContent.classList.remove("open");
    animateCoverBack();

    if (currentCard) {
      animateOtherCards(currentCard, false);
    }
  };

  for (const card of cards) {
    card.addEventListener("click", () => {
      const product = products.find(
        (item) => item.id === Number(card.dataset.id),
      );

      if (!product || currentCard === card) {
        return;
      }

      currentCard = card;
      currentCard.classList.add("clicked");

      window.setTimeout(() => {
        animateCoverUp(currentCard, product);
      }, 500);

      animateOtherCards(currentCard, true);
      openContent.classList.add("open");
    });
  }

  closeContent.addEventListener("click", onCloseClick);
  window.addEventListener("resize", resize);
};

start();
