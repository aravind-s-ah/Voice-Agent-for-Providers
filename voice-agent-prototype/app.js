// Application Logic for Voice Agent Prototype

document.addEventListener('DOMContentLoaded', () => {
  const micBtn = document.getElementById('mic-btn');
  const micStatus = document.getElementById('mic-status');
  const transcriptContainer = document.getElementById('transcript');
  
  const emptyState = document.getElementById('empty-state');
  const dataState = document.getElementById('data-state');
  const nlpLogs = document.getElementById('nlp-logs');

  let isListening = false;

  // Mock Database
  const patientDB = {
    '12345': { name: 'John Doe', status: 'Active', plan: 'Humana Gold Plus HMO', copay: '$25', deduct: '$500 / $1000' },
    '98765': { name: 'Jane Smith', status: 'Inactive', plan: 'Humana Choice PPO', copay: '$40', deduct: '$0 / $1500' }
  };

  // Simulates a user speaking
  const sampleQueries = [
    "I need to check eligibility for John Doe. His member ID is 1-2-3-4-5.",
    "Can you verify coverage for Jane Smith? ID number 9-8-7-6-5.",
    "Is member ID 12345 currently active under their plan?"
  ];
  let queryIndex = 0;

  micBtn.addEventListener('click', () => {
    if (isListening) return;

    isListening = true;
    micBtn.classList.add('listening');
    micStatus.textContent = "Listening...";
    lucide.createIcons(); // refresh icons just in case

    // Simulate ASR latency
    setTimeout(() => {
      const recognizedText = sampleQueries[queryIndex];
      queryIndex = (queryIndex + 1) % sampleQueries.length;
      
      micBtn.classList.remove('listening');
      micStatus.textContent = "Processing...";
      
      // Add user message to transcript
      addMessage('user', recognizedText);

      // Trigger NLP Engine logic
      processIntent(recognizedText);

    }, 2000); // 2 second mock recording time
  });

  function addMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}-message`;
    
    // Icon depends on sender
    const iconName = sender === 'user' ? 'user' : 'bot';
    
    msgDiv.innerHTML = `
      <div class="message-avatar"><i data-lucide="${iconName}"></i></div>
      <div class="message-bubble">${text}</div>
    `;
    
    transcriptContainer.appendChild(msgDiv);
    lucide.createIcons();
    transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
  }

  function addTypingIndicator() {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message system-message typing-msg`;
    msgDiv.innerHTML = `
      <div class="message-avatar"><i data-lucide="bot"></i></div>
      <div class="message-bubble">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    transcriptContainer.appendChild(msgDiv);
    lucide.createIcons();
    transcriptContainer.scrollTop = transcriptContainer.scrollHeight;
    return msgDiv;
  }

  function logNLP(msg, type = '') {
    const logDiv = document.createElement('div');
    logDiv.className = `log-entry ${type}`;
    logDiv.textContent = `[${new Date().toISOString().split('T')[1].substring(0, 8)}] ${msg}`;
    nlpLogs.appendChild(logDiv);
    nlpLogs.scrollTop = nlpLogs.scrollHeight;
  }

  function processIntent(text) {
    const typingUI = addTypingIndicator();
    
    logNLP(`ASR Output Received: "${text}"`, 'process');
    
    // Simulate NLP Pipeline Latency
    setTimeout(() => {
      logNLP('Running spaCy/HuggingFace NER model...', 'process');
      logNLP('Extracting intent & entities...', 'process');
      
      // Basic rule-based extraction for prototype mockup
      let extractedId = null;
      let cleanedText = text.replace(/-/g, '').replace(/ /g, ''); // strip spaces/dashes to find digit string
      const idMatch = cleanedText.match(/\d{5}/);
      if (idMatch) extractedId = idMatch[0];

      let intent = "Eligibility Verification";
      if (text.toLowerCase().includes("coverage")) intent = "Coverage Inquiry";

      logNLP(`Model Inference Complete. Entity ID: [${extractedId || 'None'}], Intent: [${intent}]`, 'success');

      let responseText = "";

      // Remove typing indicator
      typingUI.remove();

      if (extractedId && patientDB[extractedId]) {
        const p = patientDB[extractedId];
        responseText = `I found the eligibility records for ${p.name}. The status is ${p.status} under the ${p.plan}. I've displayed the full details on your dashboard.`;
        updateEligibilityCard(intent, p, extractedId);
      } else if (extractedId) {
        responseText = `I couldn't find a member with ID ${extractedId}. Could you please verify the number?`;
        hideEligibilityCard();
      } else {
        responseText = "I couldn't extract a valid Member ID from that. Can you please repeat the member ID clearly?";
        hideEligibilityCard();
      }

      addMessage('system', responseText);
      micStatus.textContent = "Tap microphone to speak";
      isListening = false;

    }, 2500); // simulate 2.5s NLP latency
  }

  function updateEligibilityCard(intent, patient, id) {
    emptyState.classList.add('hidden');
    dataState.classList.remove('hidden');

    document.getElementById('res-intent').textContent = intent;
    document.getElementById('res-name').textContent = patient.name;
    document.getElementById('res-id').textContent = id;
    
    const statusEl = document.getElementById('res-status');
    statusEl.textContent = patient.status;
    if (patient.status === 'Active') {
      statusEl.style.color = 'var(--success)';
    } else {
      statusEl.style.color = '#ef4444'; // red
    }

    document.getElementById('res-plan').textContent = patient.plan;
    document.getElementById('res-copay').textContent = patient.copay;
    document.getElementById('res-deduct').textContent = patient.deduct;
  }

  function hideEligibilityCard() {
    emptyState.classList.remove('hidden');
    dataState.classList.add('hidden');
  }

});
