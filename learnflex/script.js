// ===== CONFIGURAÇÕES E DADOS =====
const CONFIG = {
  animationDelay: 200,
  searchDelay: 300,
  progressUpdateInterval: 100,
  statisticsAnimationDuration: 2000,
};

// Base de dados de cursos para busca
const COURSES_DATABASE = [
  {
    title: "Python para Data Science",
    category: "data",
    instructor: "Dr. Ana Silva",
    students: 1247,
  },
  {
    title: "Machine Learning Avançado",
    category: "data",
    instructor: "Prof. Carlos Santos",
    students: 892,
  },
  {
    title: "JavaScript Moderno",
    category: "programacao",
    instructor: "João Oliveira",
    students: 2156,
  },
  {
    title: "React Native",
    category: "programacao",
    instructor: "Maria Costa",
    students: 1534,
  },
  {
    title: "UI/UX Design",
    category: "design",
    instructor: "Pedro Lima",
    students: 987,
  },
  {
    title: "Figma Completo",
    category: "design",
    instructor: "Laura Ferreira",
    students: 1823,
  },
  {
    title: "Marketing Digital",
    category: "marketing",
    instructor: "Roberto Alves",
    students: 2341,
  },
  {
    title: "Google Ads Avançado",
    category: "marketing",
    instructor: "Sandra Melo",
    students: 1156,
  },
  {
    title: "Excel Avançado",
    category: "data",
    instructor: "Marcos Ribeiro",
    students: 3421,
  },
  {
    title: "Power BI",
    category: "data",
    instructor: "Fernanda Rocha",
    students: 1678,
  },
  {
    title: "Vue.js",
    category: "programacao",
    instructor: "André Martins",
    students: 743,
  },
  {
    title: "Adobe Illustrator",
    category: "design",
    instructor: "Carla Dias",
    students: 1287,
  },
];

// ===== CLASSES PRINCIPAIS =====

class NavigationManager {
  constructor() {
    this.init();
  }

  init() {
    this.setupNavigation();
    this.setupMobileMenu();
    // Removido this.setupBreadcrumb() - não existe
  }

  setupNavigation() {
    const navLinks = document.querySelectorAll(".nav-link");

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();

        // Remove active class from all links
        navLinks.forEach((l) => l.classList.remove("active"));

        // Add active class to clicked link
        link.classList.add("active");

        // Update breadcrumb
        const section = link.getAttribute("data-section");
        this.updateBreadcrumb(section);

        // Smooth scroll to top
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  setupMobileMenu() {
    const mobileToggle = document.getElementById("mobileMenuToggle");
    const navMenu = document.querySelector(".nav-menu");

    if (mobileToggle) {
      mobileToggle.addEventListener("click", () => {
        mobileToggle.classList.toggle("active");
        navMenu.classList.toggle("active");
      });
    }

    // Close mobile menu when clicking outside
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-container")) {
        mobileToggle?.classList.remove("active");
        navMenu?.classList.remove("active");
      }
    });
  }

  updateBreadcrumb(section) {
    const breadcrumbContainer = document.getElementById("breadcrumbContainer");
    const sectionNames = {
      inicio: "Início",
      cursos: "Cursos",
      programacao: "Programação",
      design: "Design",
      marketing: "Marketing",
      perfil: "Perfil",
    };

    if (breadcrumbContainer && sectionNames[section]) {
      breadcrumbContainer.innerHTML = `
                <a href="#" data-section="inicio">Início</a>
                <span class="breadcrumb-separator">›</span>
                <span class="current-page">${sectionNames[section]}</span>
            `;
    }
  }
}

class SearchSystem {
  constructor() {
    this.searchInput = document.getElementById("searchInput");
    this.suggestionsContainer = document.getElementById("searchSuggestions");
    this.filters = document.querySelectorAll(".filter-chip");
    this.currentFilter = "all";
    this.searchTimeout = null;

    this.init();
  }

  init() {
    this.setupSearch();
    this.setupFilters();
    this.setupKeyboardNavigation();
  }

  setupSearch() {
    if (!this.searchInput) return;

    this.searchInput.addEventListener("input", (e) => {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.performSearch(e.target.value);
      }, CONFIG.searchDelay);
    });

    this.searchInput.addEventListener("focus", () => {
      if (this.searchInput.value) {
        this.performSearch(this.searchInput.value);
      }
    });

    // Hide suggestions when clicking outside
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-container")) {
        this.hideSuggestions();
      }
    });
  }

  setupFilters() {
    this.filters.forEach((filter) => {
      filter.addEventListener("click", () => {
        // Remove active class from all filters
        this.filters.forEach((f) => {
          f.classList.remove("active");
          f.setAttribute("aria-selected", "false");
        });

        // Add active class to clicked filter
        filter.classList.add("active");
        filter.setAttribute("aria-selected", "true");

        // Update current filter
        this.currentFilter = filter.getAttribute("data-filter");

        // Refresh search if there's a query
        if (this.searchInput.value) {
          this.performSearch(this.searchInput.value);
        }
      });
    });
  }

  setupKeyboardNavigation() {
    this.searchInput.addEventListener("keydown", (e) => {
      const suggestions =
        this.suggestionsContainer.querySelectorAll(".suggestion-item");
      let currentIndex = -1;

      suggestions.forEach((suggestion, index) => {
        if (suggestion.classList.contains("highlighted")) {
          currentIndex = index;
        }
      });

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          this.highlightSuggestion(suggestions, currentIndex + 1);
          break;
        case "ArrowUp":
          e.preventDefault();
          this.highlightSuggestion(suggestions, currentIndex - 1);
          break;
        case "Enter":
          e.preventDefault();
          if (currentIndex >= 0) {
            suggestions[currentIndex].click();
          }
          break;
        case "Escape":
          this.hideSuggestions();
          this.searchInput.blur();
          break;
      }
    });
  }

  highlightSuggestion(suggestions, index) {
    suggestions.forEach((s) => s.classList.remove("highlighted"));

    if (index >= 0 && index < suggestions.length) {
      suggestions[index].classList.add("highlighted");
      suggestions[index].scrollIntoView({ block: "nearest" });
    }
  }

  performSearch(query) {
    if (!query || query.length < 2) {
      this.hideSuggestions();
      return;
    }

    const filteredCourses = this.filterCourses(query);
    this.displaySuggestions(filteredCourses);
  }

  filterCourses(query) {
    const searchTerm = query.toLowerCase().trim();

    return COURSES_DATABASE.filter((course) => {
      const matchesQuery =
        course.title.toLowerCase().includes(searchTerm) ||
        course.instructor.toLowerCase().includes(searchTerm) ||
        course.category.toLowerCase().includes(searchTerm);

      const matchesFilter =
        this.currentFilter === "all" || course.category === this.currentFilter;

      return matchesQuery && matchesFilter;
    });
  }

  displaySuggestions(courses) {
    if (!this.suggestionsContainer) return;

    if (courses.length === 0) {
      this.suggestionsContainer.innerHTML = `
                <div class="no-results">
                    <p>Nenhum curso encontrado para "${this.searchInput.value}"</p>
                    <p>Tente pesquisar por outros termos ou categorias.</p>
                </div>
            `;
    } else {
      this.suggestionsContainer.innerHTML = courses
        .map(
          (course) => `
                <div class="suggestion-item" data-course="${
                  course.title
                }" role="option">
                    <div>
                        <div class="suggestion-title">${this.highlightMatch(
                          course.title,
                          this.searchInput.value
                        )}</div>
                        <div style="font-size: 0.75rem; color: #999; margin-top: 2px;">
                            ${course.instructor} • ${course.students} alunos
                        </div>
                    </div>
                    <div class="suggestion-category">${this.getCategoryName(
                      course.category
                    )}</div>
                </div>
            `
        )
        .join("");

      // Add click events to suggestions
      this.suggestionsContainer
        .querySelectorAll(".suggestion-item")
        .forEach((item) => {
          item.addEventListener("click", () => {
            const courseTitle = item.getAttribute("data-course");
            this.selectCourse(courseTitle);
          });
        });
    }

    this.showSuggestions();
  }

  highlightMatch(text, query) {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, "<strong>$1</strong>");
  }

  getCategoryName(category) {
    const categoryNames = {
      programacao: "Programação",
      design: "Design",
      marketing: "Marketing",
      data: "Data Science",
    };
    return categoryNames[category] || category;
  }

  selectCourse(courseTitle) {
    this.searchInput.value = courseTitle;
    this.hideSuggestions();

    // Show success message
    this.showNotification(`Curso selecionado: ${courseTitle}`, "success");
  }

  showSuggestions() {
    this.suggestionsContainer.classList.add("show");
  }

  hideSuggestions() {
    this.suggestionsContainer.classList.remove("show");
  }

  showNotification(message, type = "info") {
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${
              type === "success"
                ? "var(--success-color)"
                : "var(--primary-color)"
            };
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            animation: slideInRight 0.3s ease forwards;
        `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideOutRight 0.3s ease forwards";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

class FormValidator {
  constructor() {
    this.form = document.getElementById("enrollmentForm");
    this.progressBar = document
      .getElementById("progressBar")
      ?.querySelector(".progress-fill");
    this.progressText = document.getElementById("progressText");
    this.submitBtn = document.getElementById("submitBtn");

    this.validationRules = {
      fullName: { required: true, minLength: 3, pattern: /^[a-zA-ZÀ-ÿ\s]+$/ },
      email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
      cpf: { required: true, custom: this.validateCPF.bind(this) }, // Bind para manter contexto
      phone: { required: false, pattern: /^\(\d{2}\)\s\d{4,5}-\d{4}$/ },
    };

    this.init();
  }

  init() {
    if (!this.form) return;

    this.setupValidation();
    this.setupFormatting();
    this.setupSubmission();
    this.updateProgress();
  }

  setupValidation() {
    const inputs = this.form.querySelectorAll(".form-input");

    inputs.forEach((input) => {
      input.addEventListener("blur", () => this.validateField(input));
      input.addEventListener("input", () => {
        this.clearFieldErrors(input);
        this.updateProgress();
      });

      // Validação específica para CPF - impedir letras
      if (input.name === "cpf") {
        input.addEventListener("keypress", (e) => {
          // Permite apenas números, backspace, delete, tab, escape, enter
          const allowedKeys = ["Backspace", "Delete", "Tab", "Escape", "Enter"];
          if (allowedKeys.includes(e.key)) {
            return;
          }

          // Permite apenas dígitos (0-9)
          if (!/^\d$/.test(e.key)) {
            e.preventDefault();
          }
        });

        // Impede colar conteúdo não numérico
        input.addEventListener("paste", (e) => {
          e.preventDefault();
          const pastedData = (e.clipboardData || window.clipboardData).getData(
            "text"
          );
          const numbersOnly = pastedData.replace(/[^\d]/g, "");
          if (numbersOnly && numbersOnly.length <= 11) {
            input.value = numbersOnly;
            this.formatCPF({ target: input });
            this.validateField(input);
            this.updateProgress();
          }
        });
      }
    });
  }

  setupFormatting() {
    const cpfInput = document.getElementById("cpf");
    const phoneInput = document.getElementById("phone");

    if (cpfInput) {
      cpfInput.addEventListener("input", this.formatCPF.bind(this));
    }

    if (phoneInput) {
      phoneInput.addEventListener("input", this.formatPhone.bind(this));
    }
  }

  setupSubmission() {
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  }

  validateField(input) {
    const fieldName = input.name;
    const value = input.value.trim();
    const rules = this.validationRules[fieldName];

    if (!rules) return true;

    let isValid = true;
    let errorMessage = "";

    // Required validation
    if (rules.required && !value) {
      isValid = false;
      errorMessage = "Este campo é obrigatório";
    }
    // MinLength validation
    else if (rules.minLength && value.length < rules.minLength) {
      isValid = false;
      errorMessage = `Mínimo ${rules.minLength} caracteres`;
    }
    // Pattern validation
    else if (rules.pattern && value && !rules.pattern.test(value)) {
      isValid = false;
      errorMessage = this.getPatternErrorMessage(fieldName);
    }
    // Custom validation (CPF)
    else if (rules.custom && value && !rules.custom(value)) {
      isValid = false;
      errorMessage = this.getCustomErrorMessage(fieldName);
    }

    this.showFieldStatus(input, isValid, errorMessage);
    return isValid;
  }

  getPatternErrorMessage(fieldName) {
    const messages = {
      fullName: "Digite apenas letras e espaços",
      email: "Digite um e-mail válido",
      phone: "Formato: (11) 99999-9999",
    };
    return messages[fieldName] || "Formato inválido";
  }

  getCustomErrorMessage(fieldName) {
    const messages = {
      cpf: "CPF inválido. Verifique os dígitos",
    };
    return messages[fieldName] || "Valor inválido";
  }

  showFieldStatus(input, isValid, errorMessage = "") {
    const errorElement = document.getElementById(`${input.name}-error`);
    const successElement = document.getElementById(`${input.name}-success`);

    // Clear previous states
    input.classList.remove("error", "success");
    errorElement?.classList.remove("show");
    successElement?.classList.remove("show");

    if (input.value.trim() === "") {
      // Empty field - neutral state
      return;
    }

    if (isValid) {
      input.classList.add("success");
      successElement?.classList.add("show");
    } else {
      input.classList.add("error");
      if (errorElement) {
        errorElement.textContent = errorMessage;
        errorElement.classList.add("show");
      }
    }
  }

  clearFieldErrors(input) {
    const errorElement = document.getElementById(`${input.name}-error`);
    input.classList.remove("error");
    errorElement?.classList.remove("show");
  }

  formatCPF(e) {
    // Remove tudo que não é número
    let value = e.target.value.replace(/[^\d]/g, "");

    // Limita a 11 dígitos
    if (value.length > 11) {
      value = value.substring(0, 11);
    }

    // Aplica formatação apenas se tiver números
    if (value.length > 0) {
      if (value.length <= 3) {
        value = value;
      } else if (value.length <= 6) {
        value = value.replace(/(\d{3})(\d)/, "$1.$2");
      } else if (value.length <= 9) {
        value = value.replace(/(\d{3})(\d{3})(\d)/, "$1.$2.$3");
      } else {
        value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, "$1.$2.$3-$4");
      }
    }

    e.target.value = value;

    // Valida em tempo real se tem 11 dígitos
    const digitsOnly = value.replace(/[^\d]/g, "");
    if (digitsOnly.length > 0 && digitsOnly.length < 11) {
      this.showFieldStatus(
        e.target,
        false,
        `CPF deve ter 11 dígitos (${digitsOnly.length}/11)`
      );
    } else if (digitsOnly.length === 11) {
      // Valida CPF completo
      setTimeout(() => this.validateField(e.target), 100); // Timeout para garantir que o valor foi atualizado
    }
  }

  formatPhone(e) {
    let value = e.target.value.replace(/[^\d]/g, "");

    if (value.length <= 11) {
      value = value.replace(/(\d{2})(\d)/, "($1) $2");
      value = value.replace(/(\d{4,5})(\d{4})$/, "$1-$2");
    }

    e.target.value = value;
  }

  validateCPF(cpf) {
    console.log("Validando CPF:", cpf); // Debug

    // Remove formatação
    const digitsOnly = cpf.replace(/[^\d]/g, "");

    console.log("CPF apenas dígitos:", digitsOnly); // Debug

    // Verifica se tem exatamente 11 dígitos
    if (digitsOnly.length !== 11) {
      console.log("CPF não tem 11 dígitos");
      return false;
    }

    // Verifica se não são todos os dígitos iguais (ex: 111.111.111-11)
    if (/^(\d)\1{10}$/.test(digitsOnly)) {
      console.log("CPF com todos os dígitos iguais");
      return false;
    }

    // Validação do primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(digitsOnly.charAt(i)) * (10 - i);
    }
    let remainder = sum % 11;
    let digit1 = remainder < 2 ? 0 : 11 - remainder;

    if (digit1 !== parseInt(digitsOnly.charAt(9))) {
      console.log("Primeiro dígito verificador inválido");
      return false;
    }

    // Validação do segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(digitsOnly.charAt(i)) * (11 - i);
    }
    remainder = sum % 11;
    let digit2 = remainder < 2 ? 0 : 11 - remainder;

    const isValid = digit2 === parseInt(digitsOnly.charAt(10));
    console.log("CPF válido:", isValid); // Debug

    return isValid;
  }

  updateProgress() {
    const inputs = this.form.querySelectorAll(".form-input[required]");
    const filledInputs = Array.from(inputs).filter(
      (input) => input.value.trim() !== ""
    );
    const progress = (filledInputs.length / inputs.length) * 100;

    if (this.progressBar) {
      this.progressBar.style.width = `${progress}%`;
    }

    if (this.progressText) {
      this.progressText.textContent = `${Math.round(progress)}% completo`;
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    console.log("Formulário submetido");

    // Validate all fields
    const inputs = this.form.querySelectorAll(".form-input");
    let isFormValid = true;

    inputs.forEach((input) => {
      if (!this.validateField(input)) {
        isFormValid = false;
        console.log(`Campo inválido: ${input.name}`);
      }
    });

    if (!isFormValid) {
      this.showFormError("Por favor, corrija os erros antes de continuar.");
      console.log("Formulário inválido");
      return;
    }

    console.log("Formulário válido, iniciando submit...");

    // Show loading state
    this.setLoadingState(true);

    try {
      // Simulate API call
      console.log("Simulando envio para API...");
      await this.simulateSubmission();

      console.log("API respondeu com sucesso");

      // Success
      this.showSuccessModal();
      this.resetForm();
    } catch (error) {
      console.error("Erro no submit:", error);
      this.showFormError("Erro ao processar matrícula. Tente novamente.");
    } finally {
      this.setLoadingState(false);
    }
  }

  setLoadingState(isLoading) {
    const btnText = this.submitBtn.querySelector(".btn-text");
    const btnLoading = this.submitBtn.querySelector(".btn-loading");

    if (isLoading) {
      this.submitBtn.disabled = true;
      btnText.style.display = "none";
      btnLoading.style.display = "flex";
      this.form.classList.add("loading-state");
    } else {
      this.submitBtn.disabled = false;
      btnText.style.display = "block";
      btnLoading.style.display = "none";
      this.form.classList.remove("loading-state");
    }
  }

  async simulateSubmission() {
    // Simulate API delay
    return new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });
  }

  showFormError(message) {
    // Remove existing error messages
    const existingError = this.form.querySelector(".form-error");
    if (existingError) {
      existingError.remove();
    }

    // Create error message
    const errorDiv = document.createElement("div");
    errorDiv.className = "form-error";
    errorDiv.style.cssText = `
            background: #fdf2f2;
            color: var(--error-color);
            padding: 1rem;
            border-radius: var(--radius-md);
            margin-bottom: 1rem;
            border-left: 4px solid var(--error-color);
            animation: slideInLeft 0.3s ease forwards;
        `;
    errorDiv.textContent = message;

    // Insert at the beginning of form
    this.form.insertBefore(errorDiv, this.form.firstChild);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }

  showSuccessModal() {
    const modalOverlay = document.getElementById("modalOverlay");
    if (modalOverlay) {
      modalOverlay.style.display = "flex";
      // Force reflow before adding class
      modalOverlay.offsetHeight;
      modalOverlay.classList.add("show");

      // Focus no modal para acessibilidade
      const modalTitle = document.getElementById("modal-title");
      if (modalTitle) {
        modalTitle.focus();
      }

      console.log("Modal de sucesso exibido");
    } else {
      console.error("Modal não encontrado no DOM");
      // Fallback: exibir alert
      alert("Matrícula realizada com sucesso!");
    }
  }

  resetForm() {
    this.form.reset();

    // Clear all validation states
    const inputs = this.form.querySelectorAll(".form-input");
    inputs.forEach((input) => {
      input.classList.remove("error", "success");
      document.getElementById(`${input.name}-error`)?.classList.remove("show");
      document
        .getElementById(`${input.name}-success`)
        ?.classList.remove("show");
    });

    this.updateProgress();
  }
}

class StatisticsAnimator {
  constructor() {
    this.stats = document.querySelectorAll(".stat-number");
    this.hasAnimated = false;
    this.init();
  }

  init() {
    this.setupIntersectionObserver();
  }

  setupIntersectionObserver() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !this.hasAnimated) {
            this.animateStatistics();
            this.hasAnimated = true;
          }
        });
      },
      {
        threshold: 0.5,
      }
    );

    const socialProofSection = document.getElementById("socialProofSection");
    if (socialProofSection) {
      observer.observe(socialProofSection);
    }
  }

  animateStatistics() {
    this.stats.forEach((stat) => {
      const target = parseFloat(stat.getAttribute("data-target"));
      const duration = CONFIG.statisticsAnimationDuration;
      const startTime = performance.now();
      const isDecimal = target % 1 !== 0;

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function (ease-out)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = easeOut * target;

        if (isDecimal) {
          stat.textContent = current.toFixed(1);
        } else {
          stat.textContent = Math.floor(current).toLocaleString("pt-BR");
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    });
  }
}

class ModalManager {
  constructor() {
    this.modal = document.getElementById("modalOverlay");
    this.closeBtn = document.getElementById("modalClose");
    this.okBtn = document.getElementById("modalOk");

    this.init();
  }

  init() {
    if (!this.modal) return;

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Close button
    this.closeBtn?.addEventListener("click", () => this.closeModal());

    // OK button
    this.okBtn?.addEventListener("click", () => {
      this.closeModal();
      // Redirect to user area (simulate)
      window.location.href = "#minha-area";
    });

    // Click outside to close
    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    // Escape key to close
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.modal.classList.contains("show")) {
        this.closeModal();
      }
    });
  }

  closeModal() {
    this.modal.classList.remove("show");
    setTimeout(() => {
      this.modal.style.display = "none";
    }, 300);
  }
}

class AnimationManager {
  constructor() {
    this.init();
  }

  init() {
    this.setupScrollAnimations();
    this.addDynamicStyles();
  }

  setupScrollAnimations() {
    const elements = document.querySelectorAll(".fade-in-up");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.style.opacity = "1";
              entry.target.style.transform = "translateY(0)";
            }, index * CONFIG.animationDelay);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    elements.forEach((element) => {
      // Initial state
      element.style.opacity = "0";
      element.style.transform = "translateY(30px)";
      element.style.transition = "all 0.6s ease";

      observer.observe(element);
    });
  }

  addDynamicStyles() {
    const style = document.createElement("style");
    style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            
            @keyframes slideInLeft {
                from { transform: translateX(-100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideDown {
                from { transform: translateX(-50%) translateY(-100%); opacity: 0; }
                to { transform: translateX(-50%) translateY(0); opacity: 1; }
            }
            
            @keyframes slideUp {
                from { transform: translateX(-50%) translateY(0); opacity: 1; }
                to { transform: translateX(-50%) translateY(-100%); opacity: 0; }
            }
            
            .suggestion-item.highlighted {
                background: var(--background-light) !important;
                border-left: 3px solid var(--primary-color);
            }
        `;
    document.head.appendChild(style);
  }
}

class PerformanceOptimizer {
  constructor() {
    this.init();
  }

  init() {
    this.setupLazyLoading();
    this.setupImageOptimization();
    this.setupServiceWorker();
  }

  setupLazyLoading() {
    // Lazy load images when they come into view
    const images = document.querySelectorAll("img[data-src]");

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.remove("lazy");
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach((img) => imageObserver.observe(img));
  }

  setupImageOptimization() {
    // Add loading="lazy" to images
    const images = document.querySelectorAll("img");
    images.forEach((img) => {
      if (!img.hasAttribute("loading")) {
        img.setAttribute("loading", "lazy");
      }
    });
  }

  setupServiceWorker() {
    // Register service worker for caching (if supported)
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("SW registered: ", registration);
          })
          .catch((registrationError) => {
            console.log("SW registration failed: ", registrationError);
          });
      });
    }
  }
}

class AccessibilityEnhancer {
  constructor() {
    this.init();
  }

  init() {
    this.setupKeyboardNavigation();
    this.setupAriaLabels();
    this.setupFocusManagement();
  }

  setupKeyboardNavigation() {
    // Skip to main content
    const skipLink = document.createElement("a");
    skipLink.href = "#main-content";
    skipLink.textContent = "Pular para o conteúdo principal";
    skipLink.className = "sr-only";
    skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 6px;
            background: var(--primary-color);
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 1000;
        `;

    skipLink.addEventListener("focus", () => {
      skipLink.style.top = "6px";
    });

    skipLink.addEventListener("blur", () => {
      skipLink.style.top = "-40px";
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  setupAriaLabels() {
    // Add aria-labels to interactive elements
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.setAttribute("aria-label", "Buscar cursos");
      searchInput.setAttribute("role", "searchbox");
    }

    // Add roles to suggestion container
    const suggestions = document.getElementById("searchSuggestions");
    if (suggestions) {
      suggestions.setAttribute("role", "listbox");
    }
  }

  setupFocusManagement() {
    // Trap focus in modal
    const modal = document.getElementById("modalOverlay");
    if (modal) {
      modal.addEventListener("keydown", this.trapFocus.bind(this));
    }
  }

  trapFocus(e) {
    if (e.key !== "Tab") return;

    const modal = e.currentTarget;
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  }
}

// ===== INICIALIZAÇÃO =====

class LearnFlexApp {
  constructor() {
    this.components = {};
    this.init();
  }

  init() {
    // Wait for DOM to be fully loaded
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        this.initializeComponents()
      );
    } else {
      this.initializeComponents();
    }
  }

  initializeComponents() {
    try {
      // Initialize all components
      this.components.navigation = new NavigationManager();
      this.components.search = new SearchSystem();
      this.components.formValidator = new FormValidator();
      this.components.statistics = new StatisticsAnimator();
      this.components.modal = new ModalManager();
      this.components.animation = new AnimationManager();
      this.components.performance = new PerformanceOptimizer();
      this.components.accessibility = new AccessibilityEnhancer();

      // Setup additional event listeners
      this.setupGlobalEvents();

      console.log("LearnFlex app initialized successfully");
    } catch (error) {
      console.error("Error initializing LearnFlex app:", error);
    }
  }

  setupGlobalEvents() {
    // Handle preview button
    const previewBtn = document.getElementById("previewBtn");
    if (previewBtn) {
      previewBtn.addEventListener("click", () => {
        window.open("#preview", "_blank");
      });
    }

    // Handle smooth scrolling for internal links
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.querySelector(link.getAttribute("href"));
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // Handle window resize
    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 250);
    });

    // Handle online/offline status
    window.addEventListener("online", () => {
      this.showConnectionStatus("Conexão restaurada", "success");
    });

    window.addEventListener("offline", () => {
      this.showConnectionStatus("Sem conexão com a internet", "warning");
    });
  }

  handleResize() {
    // Adjust layouts for different screen sizes
    const mainContainer = document.querySelector(".main-container");
    if (window.innerWidth <= 768 && mainContainer) {
      mainContainer.style.gridTemplateColumns = "1fr";
    }
  }

  showConnectionStatus(message, type) {
    const notification = document.createElement("div");
    notification.className = `connection-status ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${
              type === "success"
                ? "var(--success-color)"
                : "var(--warning-color)"
            };
            color: white;
            padding: 1rem 2rem;
            border-radius: 8px;
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            animation: slideDown 0.3s ease forwards;
        `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideUp 0.3s ease forwards";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Initialize the application
const app = new LearnFlexApp();
