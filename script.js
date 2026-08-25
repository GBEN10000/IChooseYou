const searchForm = document.querySelector("#search-form");
const pokemonNameInput = document.querySelector("#pokemon-name");
const pokemonResult = document.querySelector("#pokemon-result");
const addButton = document.querySelector("#add-button");
const pokemonList = document.querySelector("#pokemon-list");

let selectedPokemon = null;

let myPokemon = JSON.parse(
    localStorage.getItem("myPokemon")
) || [];


// ==============================
// GET - Fetch Pokémon from API
// ==============================

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const pokemonName = pokemonNameInput.value
        .trim()
        .toLowerCase();

    if (!pokemonName) {
        return;
    }

    pokemonResult.innerHTML = "<p>Loading...</p>";

    addButton.disabled = true;

    try {

        const response = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${pokemonName}`
        );

        if (!response.ok) {
            throw new Error("Pokémon not found");
        }

        const pokemon = await response.json();

        selectedPokemon = {
            id: pokemon.id,
            name: pokemon.name,
            image: pokemon.sprites.front_default,
            height: pokemon.height,
            weight: pokemon.weight,
            type: pokemon.types[0].type.name
        };

        displayPokemon(selectedPokemon);

        addButton.disabled = false;

    } catch (error) {

        pokemonResult.innerHTML = `
            <p>${error.message}</p>
        `;

        selectedPokemon = null;
    }

});


// ==============================
// Display searched Pokémon
// ==============================

function displayPokemon(pokemon) {

    pokemonResult.innerHTML = `
        <article class="pokemon-card">

            <h3>${pokemon.name}</h3>

            <img
                src="${pokemon.image}"
                alt="${pokemon.name}"
            >

            <p>
                <strong>Type:</strong>
                ${pokemon.type}
            </p>

            <p>
                <strong>Height:</strong>
                ${pokemon.height}
            </p>

            <p>
                <strong>Weight:</strong>
                ${pokemon.weight}
            </p>

        </article>
    `;
}


// ==============================
// POST - Add Pokémon
// ==============================

addButton.addEventListener("click", function () {

    if (!selectedPokemon) {
        return;
    }

    const alreadyExists = myPokemon.some(
        pokemon => pokemon.id === selectedPokemon.id
    );

    if (alreadyExists) {

        alert("This Pokémon is already added.");

        return;
    }

    myPokemon.push(selectedPokemon);

    savePokemon();

    displayPokemonList();

    alert("Pokémon added successfully!");

});


// ==============================
// PUT - Update Pokémon
// ==============================

function editPokemon(id) {

    const pokemon = myPokemon.find(
        pokemon => pokemon.id === id
    );

    if (!pokemon) {
        return;
    }

    const newName = prompt(
        "Enter a new nickname:",
        pokemon.name
    );

    if (!newName || !newName.trim()) {
        return;
    }

    pokemon.nickname = newName.trim();

    savePokemon();

    displayPokemonList();
}


// ==============================
// DELETE - Remove Pokémon
// ==============================

function deletePokemon(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this Pokémon?"
    );

    if (!confirmed) {
        return;
    }

    myPokemon = myPokemon.filter(
        pokemon => pokemon.id !== id
    );

    savePokemon();

    displayPokemonList();
}


// ==============================
// Display saved Pokémon
// ==============================

function displayPokemonList() {

    if (myPokemon.length === 0) {

        pokemonList.innerHTML = `
            <p>No Pokémon added yet.</p>
        `;

        return;
    }

    pokemonList.innerHTML = myPokemon
        .map(pokemon => {

            return `
                <article class="saved-pokemon">

                    <img
                        src="${pokemon.image}"
                        alt="${pokemon.name}"
                    >

                    <div>

                        <h3>
                            ${pokemon.nickname || pokemon.name}
                        </h3>

                        <p>
                            Original name:
                            ${pokemon.name}
                        </p>

                        <p>
                            Type:
                            ${pokemon.type}
                        </p>

                    </div>

                    <div class="actions">

                        <button
                            onclick="editPokemon(${pokemon.id})"
                        >
                            Edit
                        </button>

                        <button
                            onclick="deletePokemon(${pokemon.id})"
                        >
                            Delete
                        </button>

                    </div>

                </article>
            `;

        })
        .join("");
}


// ==============================
// Save data to localStorage
// ==============================

function savePokemon() {

    localStorage.setItem(
        "myPokemon",
        JSON.stringify(myPokemon)
    );
}


// ==============================
// Load saved Pokémon
// ==============================

displayPokemonList();