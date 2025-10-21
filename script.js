document.addEventListener('DOMContentLoaded', function () {
	const resultadoEl = document.querySelector('.resultado');
	const botao = document.getElementById('consultarbotao');
	const inputCep = document.getElementById('consultarcep');
	const places = document.getElementById('resultadoplaces');
	const mensagemEl = document.getElementById('mensagem');
	const spinner = document.getElementById('spinner');

	if (!resultadoEl || !botao || !inputCep || !places || !mensagemEl || !spinner) return;

	resultadoEl.classList.add('hidden');

	function limpar() {
		places.innerHTML = '';
		mensagemEl.textContent = '';
		mensagemEl.className = '';
	}

	function mostrarSpinner(on) {
		if (on) {
			spinner.classList.remove('hidden');
			spinner.setAttribute('aria-hidden', 'false');
		} else {
			spinner.classList.add('hidden');
			spinner.setAttribute('aria-hidden', 'true');
		}
	}

	function validarCep(raw) {
		if (!raw) return false;
		const onlyNumbers = raw.replace(/\D/g, '');
		return onlyNumbers.length === 8 ? onlyNumbers : false;
	}

	botao.addEventListener('click', async function () {
		limpar();
		const raw = inputCep.value;
		const cep = validarCep(raw);
		if (!cep) {
			mensagemEl.textContent = 'Informe um CEP válido com 8 dígitos.';
			mensagemEl.classList.add('erro');
			inputCep.focus();
			return;
		}

		resultadoEl.classList.remove('hidden');
		mostrarSpinner(true);

		try {
			const url = `https://viacep.com.br/ws/${cep}/json/`;
			const res = await fetch(url, { cache: 'no-store' });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const data = await res.json();

			if (data.erro) {
				mensagemEl.textContent = 'CEP não encontrado.';
				mensagemEl.classList.add('erro');
				places.innerHTML = '';
			} else {
				places.innerHTML = `
					<p><strong>CEP:</strong> ${data.cep || ''}</p>
					<p><strong>Logradouro:</strong> ${data.logradouro || '-'}</p>
					<p><strong>Bairro:</strong> ${data.bairro || '-'}</p>
					<p><strong>Localidade/UF:</strong> ${data.localidade || '-'} / ${data.uf || '-'}</p>
					<p><strong>Complemento:</strong> ${data.complemento || '-'}</p>
				`;
				mensagemEl.textContent = 'Consulta realizada com sucesso.';
				mensagemEl.classList.add('sucesso');
			}
		} catch (err) {
			mensagemEl.textContent = 'Erro ao consultar o CEP. Verifique sua conexão.';
			mensagemEl.classList.add('erro');
			places.innerHTML = '';
			console.error(err);
		} finally {
			mostrarSpinner(false);
			resultadoEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	});
});


