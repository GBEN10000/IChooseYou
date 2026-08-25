// ========================================
// DOM Elements
// ========================================

const searchForm = document.querySelector("#search-form");
const pokemonNameInput = document.querySelector("#pokemon-name");
const pokemonResult = document.querySelector("#pokemon-result");
const addButton = document.querySelector("#add-button");
const pokemonList = document.querySelector("#pokemon-list");


// ========================================
// Sounds
// ========================================

const searchSound = new Audio("sounds/add.mpeg");
const addSound = new Audio("sounds/search.mpeg");


// ========================================
// Variables
// ========================================

let selectedPokemon = null;

let myPokemon = JSON.parse(
    localStorage.getItem("myPokemon")
) || [];


// ========================================
// GET - Search Pokémon
// ========================================

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const pokemonName = pokemonNameInput.value
        .trim()
        .toLowerCase();

    if (!pokemonName) {
        return;
    }

    pokemonResult.innerHTML = `
        <p>Loading...</p>
    `;

    addButton.disabled = true;

    try {

        const response = await fetch(
            `https://pokeapi.co/api/v2/pokemon/${pokemonName}`
        );

        if (!response.ok) {
            throw new Error("Pokémon not found");
        }

        const pokemon = await response.json();


        // Store the required Pokémon information

        selectedPokemon = {

            id: pokemon.id,

            name: pokemon.name,

            image: pokemon.sprites.front_default,

            height: pokemon.height,

            weight: pokemon.weight,

            type: pokemon.types[0].type.name
        };


        // Display Pokémon

        displayPokemon(selectedPokemon);


        // Play search sound

        searchSound.currentTime = 0;
        searchSound.play();


        // Enable Add button

        addButton.disabled = false;

    }

    catch (error) {

        pokemonResult.innerHTML = `
            <p>${error.message}</p>
        `;

        selectedPokemon = null;

        addButton.disabled = true;
    }

});


// ========================================
// Display Pokémon Details
// ========================================

function displayPokemon(pokemon) {

    pokemonResult.innerHTML = `

        <article class="pokemon-card">

            <h3>
                ${pokemon.name}
            </h3>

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


// ========================================
// POST - Add Pokémon to Favorites
// ========================================

addButton.addEventListener("click", function () {

    // Make sure a Pokémon has been selected

    if (!selectedPokemon) {
        return;
    }


    // Check whether Pokémon already exists

    const alreadyExists = myPokemon.some(
        pokemon => pokemon.id === selectedPokemon.id
    );


    if (alreadyExists) {

        alert("This Pokémon is already in your favorites.");

        return;
    }


    // Add Pokémon

    myPokemon.push(selectedPokemon);


    // Save to localStorage

    savePokemon();


    // Update the displayed list

    displayPokemonList();


    // Play add sound

    addSound.currentTime = 0;
    addSound.play();


    alert("Pokémon added to favorites!");

});


// ========================================
// PUT - Edit Pokémon
// ========================================

function editPokemon(id) {

    const pokemon = myPokemon.find(
        pokemon => pokemon.id === id
    );


    if (!pokemon) {
        return;
    }


    // Ask user for nickname

    const newName = prompt(
        "Enter a nickname:",
        pokemon.nickname || pokemon.name
    );


    // Cancelled or empty input

    if (!newName || !newName.trim()) {
        return;
    }


    // Update Pokémon

    pokemon.nickname = newName.trim();


    // Save updated data

    savePokemon();


    // Refresh list

    displayPokemonList();

}


// ========================================
// DELETE - Delete Pokémon
// ========================================

function deletePokemon(id) {

    const confirmed = confirm(
        "Are you sure you want to remove this Pokémon?"
    );


    if (!confirmed) {
        return;
    }


    // Remove Pokémon

    myPokemon = myPokemon.filter(
        pokemon => pokemon.id !== id
    );


    // Save updated list

    savePokemon();


    // Refresh list

    displayPokemonList();

}


// ========================================
// Display Favorite Pokémon
// ========================================

function displayPokemonList() {

    // No Pokémon

    if (myPokemon.length === 0) {

        pokemonList.innerHTML = `
            <p>No Pokémon added yet.</p>
        `;

        return;
    }


    // Create HTML for every Pokémon

    pokemonList.innerHTML = myPokemon
        .map(function (pokemon) {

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
                            type="button"
                            onclick="editPokemon(${pokemon.id})"
                        >
                            Edit
                        </button>


                        <button
                            type="button"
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


// ========================================
// Save Pokémon to localStorage
// ========================================

function savePokemon() {

    localStorage.setItem(
        "myPokemon",
        JSON.stringify(myPokemon)
    );

}


// ========================================
// Load Pokémon when page opens
// ========================================

displayPokemonList();