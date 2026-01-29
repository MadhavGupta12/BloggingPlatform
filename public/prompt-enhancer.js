// ===== PROMPT ENHANCER FUNCTIONS =====

let currentEnhancedPromptId = null;

// Character counter for prompt textarea
document.addEventListener('DOMContentLoaded', function() {
  const promptTextarea = document.getElementById('originalPrompt');
  if (promptTextarea) {
    promptTextarea.addEventListener('input', function() {
      document.getElementById('promptCharCount').textContent = this.value.length;
    });
  }
});

// Enhance prompt function
async function enhancePrompt(event) {
  event.preventDefault();

  const prompt = document.getElementById('originalPrompt').value.trim();
  const context = document.getElementById('promptContext').value.trim();
  const targetAudience = document.getElementById('targetAudience').value;
  const outputFormat = document.getElementById('outputFormat').value;
  const includeExamples = document.getElementById('includeExamples').checked;

  if (prompt.length < 10) {
    showToast('Your prompt needs to be at least 10 characters long! ✍️', 'error');
    return;
  }

  // Show loading state
  document.getElementById('enhancementLoading').classList.remove('hidden');
  document.getElementById('enhancementResults').classList.add('hidden');

  try {
    const response = await fetch('/api/v1/prompts/enhance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt,
        context,
        targetAudience,
        outputFormat,
        includeExamples
      })
    });

    const data = await response.json();

    if (response.ok) {
      currentEnhancedPromptId = data.data.id;
      displayEnhancementResults(data.data);
      showToast('✨ Your prompt has been enhanced!', 'success');
    } else {
      showToast(data.message || 'Failed to enhance prompt. Please try again.', 'error');
    }
  } catch (error) {
    console.error('Enhancement error:', error);
    showToast('Oops! Something went wrong. Please try again. 🔧', 'error');
  } finally {
    document.getElementById('enhancementLoading').classList.add('hidden');
  }
}

// Display enhancement results
function displayEnhancementResults(data) {
  // Update analysis scores
  document.getElementById('clarityScore').textContent = data.analysis.clarity;
  document.getElementById('improvementScore').textContent = data.improvementScore;
  document.getElementById('wordCount').textContent = data.analysis.wordCount;
  document.getElementById('improvementCount').textContent = data.improvements.length;

  // Display enhanced prompt
  document.getElementById('enhancedPromptText').textContent = data.enhanced;

  // Display improvements list
  const improvementsList = document.getElementById('improvementsList');
  improvementsList.innerHTML = data.improvements.map(improvement => `
    <li class="flex items-start">
      <i class="fas fa-check-circle text-green-500 mr-3 mt-1"></i>
      <span class="text-gray-700">${improvement}</span>
    </li>
  `).join('');

  // Show results section
  document.getElementById('enhancementResults').classList.remove('hidden');
  
  // Scroll to results
  document.getElementById('enhancementResults').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Copy enhanced prompt to clipboard
async function copyEnhancedPrompt() {
  const enhancedText = document.getElementById('enhancedPromptText').textContent;
  
  try {
    await navigator.clipboard.writeText(enhancedText);
    showToast('📋 Enhanced prompt copied to clipboard!', 'success');
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = enhancedText;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showToast('📋 Enhanced prompt copied to clipboard!', 'success');
  }
}

// Reset prompt enhancer form
function resetPromptEnhancer() {
  document.getElementById('promptEnhancerForm').reset();
  document.getElementById('promptCharCount').textContent = '0';
  document.getElementById('enhancementResults').classList.add('hidden');
  currentEnhancedPromptId = null;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show rating modal (placeholder - can be expanded)
function showRatingModal() {
  if (!currentEnhancedPromptId) {
    showToast('No enhancement to rate!', 'error');
    return;
  }
  
  const rating = prompt('Rate this enhancement (1-5 stars):');
  if (rating && rating >= 1 && rating <= 5) {
    rateEnhancement(currentEnhancedPromptId, parseInt(rating));
  }
}

// Rate enhancement
async function rateEnhancement(promptId, rating, feedback = '') {
  try {
    const response = await fetch(`/api/v1/prompts/${promptId}/rate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ rating, feedback })
    });

    const data = await response.json();

    if (response.ok) {
      showToast('⭐ Thank you for your feedback!', 'success');
    } else {
      showToast(data.message || 'Failed to submit rating', 'error');
    }
  } catch (error) {
    console.error('Rating error:', error);
    showToast('Failed to submit rating. Please try again.', 'error');
  }
}
