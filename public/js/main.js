// JavaScript principal para MediaSistente Care

document.addEventListener('DOMContentLoaded', function() {
  // Confirmación de eliminación
  const deleteButtons = document.querySelectorAll('.btn-delete');
  deleteButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      if (!confirm('¿Está seguro de que desea eliminar este registro? Esta acción no se puede deshacer.')) {
        e.preventDefault();
        return false;
      }
    });
  });

  // Validación de formularios
  const forms = document.querySelectorAll('form[data-validate]');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const requiredFields = form.querySelectorAll('[required]');
      let isValid = true;
      
      requiredFields.forEach(field => {
        if (!field.value.trim()) {
          isValid = false;
          field.classList.add('error');
        } else {
          field.classList.remove('error');
        }
      });
      
      if (!isValid) {
        e.preventDefault();
        alert('Por favor complete todos los campos requeridos');
      }
    });
  });

  // Validación de cédula venezolana
  const cedulaInput = document.querySelector('#cedula');
  if (cedulaInput) {
    cedulaInput.addEventListener('blur', function() {
      const cedula = this.value.trim();
      const pattern = /^[VE]-\d{7,9}$/i;
      
      if (cedula && !pattern.test(cedula)) {
        alert('Formato de cédula inválido. Use: V-XXXXXXXX o E-XXXXXXXX');
        this.classList.add('error');
      } else {
        this.classList.remove('error');
      }
    });
    
    // Auto-formatear cédula mientras se escribe
    cedulaInput.addEventListener('input', function() {
      let value = this.value.toUpperCase().replace(/[^VE0-9]/g, '');
      
      // Insertar guión después de V o E
      if (value.length > 1 && !value.includes('-')) {
        value = value.charAt(0) + '-' + value.substring(1);
      }
      
      // Limitar longitud máxima
      if (value.length > 11) {
        value = value.substring(0, 11);
      }
      
      this.value = value;
    });
  }

  // Tabs de navegación
  const tabLinks = document.querySelectorAll('.tab-link');
  tabLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      tabLinks.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
    });
  });

  // Auto-ocultar alertas después de 5 segundos
  const alerts = document.querySelectorAll('.alert');
  alerts.forEach(alert => {
    setTimeout(() => {
      alert.style.opacity = '0';
      alert.style.transition = 'opacity 0.5s ease';
      setTimeout(() => alert.remove(), 500);
    }, 5000);
  });

  // Previsualización de imagen antes de subir
  const fotoInput = document.querySelector('#foto');
  const previewContainer = document.querySelector('#foto-preview');
  
  if (fotoInput && previewContainer) {
    fotoInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      
      if (file) {
        // Validar tipo de archivo
        if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
          alert('Solo se permiten imágenes JPG y PNG');
          this.value = '';
          return;
        }
        
        // Validar tamaño (5MB máximo)
        if (file.size > 5 * 1024 * 1024) {
          alert('La imagen no debe superar los 5MB');
          this.value = '';
          return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
          previewContainer.innerHTML = `
            <img src="${e.target.result}" alt="Vista previa" style="max-width: 200px; max-height: 200px; border-radius: 8px; margin-top: 1rem;">
          `;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Agregar medicamentos dinámicamente en recetas
  const agregarMedicamentoBtn = document.querySelector('#agregar-medicamento');
  const medicamentosContainer = document.querySelector('#medicamentos-container');
  
  if (agregarMedicamentoBtn && medicamentosContainer) {
    let medicamentoIndex = 0;
    
    agregarMedicamentoBtn.addEventListener('click', function() {
      medicamentoIndex++;
      const nuevoMedicamento = document.createElement('div');
      nuevoMedicamento.className = 'medicamento-item card mb-2';
      nuevoMedicamento.innerHTML = `
        <div class="grid grid-2 flex-gap">
          <div class="form-group">
            <label class="form-label">Medicamento</label>
            <input type="text" name="medicamentos[${medicamentoIndex}][nombre]" class="form-control" required>
          </div>
          <div class="form-group">
            <label class="form-label">Dosis</label>
            <input type="text" name="medicamentos[${medicamentoIndex}][dosis]" class="form-control" placeholder="Ej: 500mg" required>
          </div>
          <div class="form-group">
            <label class="form-label">Frecuencia</label>
            <input type="text" name="medicamentos[${medicamentoIndex}][frecuencia]" class="form-control" placeholder="Ej: Cada 8 horas" required>
          </div>
          <div class="form-group">
            <label class="form-label">Duración</label>
            <input type="text" name="medicamentos[${medicamentoIndex}][duracion]" class="form-control" placeholder="Ej: 7 días" required>
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm btn-eliminar-medicamento">Eliminar</button>
      `;
      
      medicamentosContainer.appendChild(nuevoMedicamento);
    });
    
    // Delegación de eventos para eliminar medicamentos
    medicamentosContainer.addEventListener('click', function(e) {
      if (e.target.classList.contains('btn-eliminar-medicamento')) {
        e.target.closest('.medicamento-item').remove();
      }
    });
  }

  // Imprimir receta
  const imprimirBtn = document.querySelector('#imprimir-receta');
  if (imprimirBtn) {
    imprimirBtn.addEventListener('click', function() {
      window.print();
    });
  }

  // Filtrar citas por estado
  const filtroEstado = document.querySelector('#filtro-estado');
  if (filtroEstado) {
    filtroEstado.addEventListener('change', function() {
      const estado = this.value;
      const url = new URL(window.location);
      if (estado) {
        url.searchParams.set('estado', estado);
      } else {
        url.searchParams.delete('estado');
      }
      window.location = url.toString();
    });
  }

  // Búsqueda de pacientes
  const searchForm = document.querySelector('#search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
      const searchInput = this.querySelector('input[name="search"]');
      if (!searchInput.value.trim()) {
        e.preventDefault();
        window.location = '/pacientes';
      }
    });
  }

  console.log('MediaSistente Care - Sistema cargado correctamente');
});
