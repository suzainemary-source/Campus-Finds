
// ===================================
// 1. LOCAL STORAGE
// ===================================

console.log("UCLM Campus Finds is ready!");

const ACCOUNTS_KEY = "uclm_accounts";
const PRODUCTS_KEY = "uclm_products";
const CURRENT_USER_KEY = "uclm_current_user";

function getAccounts() {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];
}

function getProducts() {
    return JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || [];
}

function saveProducts(products) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
}


// ===================================
// 2. REGISTER ACCOUNT
// ===================================

const registerForm = document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const fullname = document.getElementById("fullname").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        const accounts = getAccounts();

        const existingAccount = accounts.find(function(account) {
            return account.email === email;
        });

        if (existingAccount) {
            alert("This email is already registered!");
            return;
        }

        const newAccount = {
            id: Date.now().toString(),
            fullname: fullname,
            email: email,
            password: password,
            messenger: ""
        };

        accounts.push(newAccount);

        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newAccount));

        alert("Account created successfully!");

        window.location.href = "dashboard.html";
    });

}


// ===================================
// 3. LOGIN
// ===================================

const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        const accounts = getAccounts();

        const account = accounts.find(function(user) {
            return user.email === email && user.password === password;
        });

        if (!account) {
            alert("Incorrect email or password!");
            return;
        }

        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(account));

        alert("Login successful!");

        window.location.href = "dashboard.html";
    });

}


// ===================================
// 4. LOG OUT
// ===================================

const logoutLink = document.querySelector('.main-header a[href="login.html"]');

if (logoutLink) {

    logoutLink.addEventListener("click", function(event) {
        event.preventDefault();

        localStorage.removeItem(CURRENT_USER_KEY);

        window.location.href = "login.html";
    });

}


// ===================================
// 5. PAGE LOGIN PROTECTION
// ===================================

const protectedPage =
    document.getElementById("product-list") ||
    document.getElementById("upload-form") ||
    document.getElementById("profile-form") ||
    document.getElementById("my-products");

if (protectedPage && !getCurrentUser()) {
    alert("Please log in first.");
    window.location.href = "login.html";
}


// ===================================
// 6. UPLOAD PRODUCT
// ===================================

const uploadForm = document.getElementById("upload-form");

if (uploadForm) {

    uploadForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const user = getCurrentUser();

        if (!user) {
            alert("Please log in first.");
            window.location.href = "login.html";
            return;
        }

        const productName = document.getElementById("product-name").value.trim();
        const category = document.getElementById("category").value;
        const description = document.getElementById("description").value.trim();
        const price = Number(document.getElementById("price").value);
        const condition = document.getElementById("condition").value;
        const imageFile = document.getElementById("product-image").files[0];
        const messenger = document.getElementById("messenger").value.trim();

        if (!imageFile) {
            alert("Please select a product photo.");
            return;
        }

        if (!Number.isFinite(price) || price < 0) {
            alert("Please enter a valid price.");
            return;
        }

        if (!imageFile.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        if (imageFile.size > 3 * 1024 * 1024) {
            alert("Please choose an image smaller than 3MB.");
            return;
        }

        const reader = new FileReader();

        reader.onload = function() {

            try {
                const image = new Image();

                image.onload = function() {

                    try {
                        const canvas = document.createElement("canvas");

                        const maxSize = 600;
                        const scale = Math.min(
                            1,
                            maxSize / Math.max(image.width, image.height)
                        );

                        canvas.width = Math.round(image.width * scale);
                        canvas.height = Math.round(image.height * scale);

                        const context = canvas.getContext("2d");

                        context.drawImage(
                            image,
                            0,
                            0,
                            canvas.width,
                            canvas.height
                        );

                        const imageData = canvas.toDataURL("image/jpeg", 0.65);

                        const products = getProducts();

                        const newProduct = {
                            id: Date.now().toString(),
                            sellerId: user.id,
                            sellerName: user.fullname,
                            productName: productName,
                            category: category,
                            description: description,
                            price: price,
                            condition: condition,
                            image: imageData,
                            messenger: messenger || user.messenger || "",
                            status: "Available",
                            date: new Date().toISOString()
                        };

                        products.push(newProduct);

                        saveProducts(products);

                        alert("Product uploaded successfully!");

                        uploadForm.reset();

                        window.location.href = "dashboard.html";

                    } catch (error) {
                        alert("Unable to save product. Browser storage may be full.");
                        console.error(error);
                    }
                };

                image.onerror = function() {
                    alert("Unable to read this image. Please choose another one.");
                };

                image.src = reader.result;

            } catch (error) {
                alert("Unable to process image.");
                console.error(error);
            }
        };

        reader.onerror = function() {
            alert("Unable to read your selected photo.");
        };

        reader.readAsDataURL(imageFile);

    });

}


// ===================================
// 7. DISPLAY PRODUCTS ON DASHBOARD
// ===================================

const productList = document.getElementById("product-list");

if (productList) {

    function displayProducts(products) {

        productList.innerHTML = "";

        if (products.length === 0) {
            productList.textContent = "No products found.";
            return;
        }

        products.forEach(function(product) {

            const card = document.createElement("div");
            card.className = "product-card";

            const image = document.createElement("img");
            image.src = product.image || "images/profile.png";
            image.alt = product.productName;
            image.className = "product-image";

            const name = document.createElement("h3");
            name.textContent = product.productName;

            const price = document.createElement("p");
            price.textContent = "₱" + Number(product.price).toFixed(2);

            const description = document.createElement("p");
            description.textContent = product.description;

            const category = document.createElement("p");
            category.textContent = "Category: " + product.category;

            const condition = document.createElement("p");
            condition.textContent = "Condition: " + product.condition;

            const seller = document.createElement("p");
            seller.textContent = "Seller: " + product.sellerName;

            const status = document.createElement("p");
            status.textContent = product.status;
            status.className = product.status === "Sold"
                ? "status sold-out"
                : "status available";

            const contact = document.createElement("a");
            contact.textContent = "Contact Seller";
            contact.className = "contact-seller";
            contact.href = product.messenger || "#";
            contact.target = "_blank";
            contact.rel = "noopener noreferrer";

            if (product.status === "Sold" || !product.messenger) {
                contact.textContent = product.status === "Sold"
                    ? "Sold Out"
                    : "Contact unavailable";

                contact.removeAttribute("href");
                contact.removeAttribute("target");
            }

            card.appendChild(image);
            card.appendChild(name);
            card.appendChild(price);
            card.appendChild(description);
            card.appendChild(category);
            card.appendChild(condition);
            card.appendChild(seller);
            card.appendChild(status);
            card.appendChild(contact);

            productList.appendChild(card);

        });
    }

    function loadProducts() {
        const products = getProducts();
        displayProducts(products);
    }

    loadProducts();

    // SEARCH PRODUCTS

    const searchButton = document.getElementById("search-button");
    const searchInput = document.getElementById("search");

    function searchProducts() {

        const searchText = searchInput.value.toLowerCase().trim();

        const products = getProducts();

        const filteredProducts = products.filter(function(product) {

            return (
                product.productName.toLowerCase().includes(searchText) ||
                product.category.toLowerCase().includes(searchText) ||
                product.description.toLowerCase().includes(searchText)
            );

        });

        displayProducts(filteredProducts);
    }

    if (searchButton && searchInput) {

        searchButton.addEventListener("click", searchProducts);

        searchInput.addEventListener("keypress", function(event) {
            if (event.key === "Enter") {
                event.preventDefault();
                searchProducts();
            }
        });
    }
}


// ===================================
// 8. MY PROFILE AND MY LISTINGS
// ===================================

const profileForm = document.getElementById("profile-form");
const myProducts = document.getElementById("my-products");

if (profileForm || myProducts) {

    const user = getCurrentUser();

    if (user) {

        // DISPLAY PROFILE INFORMATION

        if (profileForm) {

            document.getElementById("fullname").value = user.fullname || "";
            document.getElementById("email").value = user.email || "";
            document.getElementById("messenger").value = user.messenger || "";

        }

        // SAVE PROFILE

        if (profileForm) {

            profileForm.addEventListener("submit", function(event) {
                event.preventDefault();

                const fullname = document.getElementById("fullname").value.trim();
                const messenger = document.getElementById("messenger").value.trim();

                if (!fullname || !messenger) {
                    alert("Please complete your profile information.");
                    return;
                }

                const accounts = getAccounts();

                const accountIndex = accounts.findIndex(function(account) {
                    return account.id === user.id;
                });

                if (accountIndex === -1) {
                    alert("Account not found.");
                    return;
                }

                accounts[accountIndex].fullname = fullname;
                accounts[accountIndex].messenger = messenger;

                localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));

                const updatedUser = accounts[accountIndex];

                localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));

                alert("Profile updated successfully!");

            });
        }


        // LOAD MY PRODUCTS

        function loadMyProducts() {

            const products = getProducts();

            const myListings = products.filter(function(product) {
                return product.sellerId === user.id;
            });

            displayMyProducts(myListings);
        }


        // DISPLAY MY PRODUCTS

        function displayMyProducts(products) {

            myProducts.innerHTML = "";

            if (products.length === 0) {
                myProducts.textContent = "You haven't uploaded any products yet.";
                return;
            }

            products.forEach(function(product) {

                const card = document.createElement("div");
                card.className = "product-card";

                const image = document.createElement("img");
                image.src = product.image || "images/profile.png";
                image.alt = product.productName;
                image.className = "product-image";

                const name = document.createElement("h3");
                name.textContent = product.productName;

                const price = document.createElement("p");
                price.textContent = "Price: ₱" + Number(product.price).toFixed(2);

                const description = document.createElement("p");
                description.textContent = product.description;

                const status = document.createElement("p");
                status.textContent = product.status;
                status.className = product.status === "Sold"
                    ? "status sold-out"
                    : "status available";


                // CONTACT SELLER

                const contactButton = document.createElement("a");
                contactButton.textContent = "Contact Seller";
                contactButton.className = "contact-seller";
                contactButton.href = product.messenger || "#";
                contactButton.target = "_blank";
                contactButton.rel = "noopener noreferrer";

                if (!product.messenger) {
                    contactButton.textContent = "Messenger link unavailable";
                    contactButton.removeAttribute("href");
                    contactButton.removeAttribute("target");
                }


                // EDIT PRODUCT

                const editButton = document.createElement("button");
                editButton.textContent = "Edit Product";

                editButton.addEventListener("click", function() {

                    const newName = prompt("Enter product name:", product.productName);

                    if (newName === null) return;

                    const newPrice = prompt("Enter product price:", product.price);

                    if (newPrice === null) return;

                    const newDescription = prompt(
                        "Enter product description:",
                        product.description
                    );

                    if (newDescription === null) return;

                    if (
                        !newName.trim() ||
                        !newDescription.trim() ||
                        !Number.isFinite(Number(newPrice)) ||
                        Number(newPrice) < 0
                    ) {
                        alert("Please enter valid product information.");
                        return;
                    }

                    updateProduct(product.id, {
                        productName: newName.trim(),
                        price: Number(newPrice),
                        description: newDescription.trim()
                    });

                    alert("Product updated successfully!");
                    loadMyProducts();
                });


                // MARK AS SOLD OR AVAILABLE

                const statusButton = document.createElement("button");

                statusButton.textContent = product.status === "Sold"
                    ? "Mark as Available"
                    : "Mark as Sold";

                statusButton.addEventListener("click", function() {

                    const newStatus = product.status === "Sold"
                        ? "Available"
                        : "Sold";

                    updateProduct(product.id, {
                        status: newStatus
                    });

                    alert("Product status changed to " + newStatus + "!");
                    loadMyProducts();
                });


                // DELETE PRODUCT

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete Product";

                deleteButton.addEventListener("click", function() {

                    const confirmDelete = confirm(
                        "Are you sure you want to permanently delete this product?"
                    );

                    if (!confirmDelete) return;

                    const remainingProducts = getProducts().filter(function(item) {
                        return item.id !== product.id;
                    });

                    saveProducts(remainingProducts);

                    alert("Product deleted successfully!");

                    loadMyProducts();
                });


                // BUTTON CONTAINER

                const buttonContainer = document.createElement("div");
                buttonContainer.className = "product-actions";

                buttonContainer.appendChild(contactButton);
                buttonContainer.appendChild(editButton);
                buttonContainer.appendChild(statusButton);
                buttonContainer.appendChild(deleteButton);


                // ADD ELEMENTS TO CARD

                card.appendChild(image);
                card.appendChild(name);
                card.appendChild(price);
                card.appendChild(description);
                card.appendChild(status);
                card.appendChild(buttonContainer);

                myProducts.appendChild(card);

            });
        }


        // START PROFILE

        if (myProducts) {
            loadMyProducts();
        }

    }
}


// ===================================
// 9. UPDATE PRODUCT
// ===================================

function updateProduct(productId, changes) {

    const products = getProducts();

    const productIndex = products.findIndex(function(product) {
        return product.id === productId;
    });

    if (productIndex === -1) return;

    products[productIndex] = {
        ...products[productIndex],
        ...changes
    };

    saveProducts(products);
}
