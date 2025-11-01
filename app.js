const recipeForm = document.getElementById('recipeForm');
const recipeList = document.getElementById('recipeList');

async function loadRecipes() {
  try {
    const res = await fetch('/recipes');
    const recipes = await res.json();
    recipeList.innerHTML = '';

    if (!recipes.length) {
      recipeList.innerHTML = '<li>Nenhuma receita cadastrada ainda.</li>';
      return;
    }

    recipes.forEach(r => {
      const li = document.createElement('li');
      li.innerHTML = `
        <h3>${r.title}</h3>
        <p><strong>Ingredientes:</strong> ${r.ingredients}</p>
        <p><strong>Modo de preparo:</strong> ${r.instructions}</p>
        <button class="deleteBtn">Excluir</button>
      `;
      li.querySelector('.deleteBtn').addEventListener('click', () => deleteRecipe(r.id));
      recipeList.appendChild(li);
    });
  } catch (err) {
    recipeList.innerHTML = '<li>Erro ao carregar receitas.</li>';
    console.error(err);
  }
}

recipeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const recipe = {
    title: document.getElementById('title').value.trim(),
    ingredients: document.getElementById('ingredients').value.trim(),
    instructions: document.getElementById('instructions').value.trim()
  };

  if (!recipe.title || !recipe.ingredients || !recipe.instructions) return;

  try {
    await fetch('/recipes', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(recipe)
    });
    recipeForm.reset();
    loadRecipes();
  } catch (err) {
    console.error(err);
    alert('Erro ao salvar receita');
  }
});

async function deleteRecipe(id) {
  if (!confirm('Deseja realmente excluir esta receita?')) return;
  try {
    await fetch(`/recipes/${id}`, { method: 'DELETE' });
    loadRecipes();
  } catch (err) {
    console.error(err);
    alert('Erro ao excluir receita.');
  }
}

document.addEventListener('DOMContentLoaded', loadRecipes);
