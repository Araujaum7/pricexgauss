document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('calc-form');
    const resGauss = document.getElementById('res-gauss');
    const resPrice = document.getElementById('res-price');
    const tablesSection = document.getElementById('tables-section');
    const tableGaussBody = document.querySelector('#table-gauss tbody');
    const tablePriceBody = document.querySelector('#table-price tbody');
    
    // Tab switching logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked
            btn.classList.add('active');
            const target = document.getElementById(btn.dataset.tab);
            target.classList.add('active');
        });
    });

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const vp = parseFloat(document.getElementById('vp').value);
        const n = parseInt(document.getElementById('n').value);
        const i = parseFloat(document.getElementById('i').value) / 100; // convert to decimal

        if (isNaN(vp) || isNaN(n) || isNaN(i) || vp <= 0 || n <= 0 || i < 0) {
            alert('Por favor, insira valores válidos.');
            return;
        }

        // --- CÁLCULO PMT GAUSS ---
        // Fórmula fornecida: PMT = (VP * (i * n) + VP) / ( ((i * (n - 1)) / 2 + 1) * n )
        const numeratorGauss = (vp * (i * n)) + vp;
        const denominatorGauss = (((i * (n - 1)) / 2) + 1) * n;
        const pmtGauss = numeratorGauss / denominatorGauss;
        
        // --- CÁLCULO PMT PRICE ---
        // Fórmula Price: PMT = VP * (i * (1+i)^n) / ((1+i)^n - 1)
        let pmtPrice = 0;
        if (i === 0) {
            pmtPrice = vp / n;
        } else {
            const factor = Math.pow(1 + i, n);
            pmtPrice = vp * ((i * factor) / (factor - 1));
        }

        // Atualiza Cards de Resultado
        resGauss.textContent = formatCurrency(pmtGauss);
        resPrice.textContent = formatCurrency(pmtPrice);

        // --- GERAÇÃO DA TABELA GAUSS ---
        // Distribuição dos juros em Progressão Aritmética (PA) Decrescente
        tableGaussBody.innerHTML = '';
        const totalPaidGauss = pmtGauss * n;
        const totalInterestGauss = totalPaidGauss - vp;
        const weightSumGauss = (n * (n + 1)) / 2;
        const baseInterestGauss = totalInterestGauss / weightSumGauss;
        
        let balanceGauss = vp;

        // Linha 0
        tableGaussBody.innerHTML += `
            <tr>
                <td>0</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>${formatCurrency(balanceGauss)}</td>
            </tr>
        `;

        for (let k = 1; k <= n; k++) {
            const interest = baseInterestGauss * (n - k + 1);
            let amort = pmtGauss - interest;
            
            // Ajuste na última parcela para arredondamentos
            if (k === n) {
                amort = balanceGauss; 
            }
            
            balanceGauss -= amort;
            if (balanceGauss < 0.01) balanceGauss = 0; // Prevenir erro de precisão (-0.00)

            tableGaussBody.innerHTML += `
                <tr>
                    <td>${k}</td>
                    <td>${formatCurrency(pmtGauss)}</td>
                    <td>${formatCurrency(interest)}</td>
                    <td>${formatCurrency(amort)}</td>
                    <td>${formatCurrency(balanceGauss)}</td>
                </tr>
            `;
        }

        // --- GERAÇÃO DA TABELA PRICE ---
        tablePriceBody.innerHTML = '';
        let balancePrice = vp;

        // Linha 0
        tablePriceBody.innerHTML += `
            <tr>
                <td>0</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>${formatCurrency(balancePrice)}</td>
            </tr>
        `;

        for (let k = 1; k <= n; k++) {
            let interest = balancePrice * i;
            let amort = pmtPrice - interest;
            
            // Ajuste na última parcela para arredondamentos
            if (k === n) {
                amort = balancePrice;
            }
            
            balancePrice -= amort;
            if (balancePrice < 0.01) balancePrice = 0;

            // Parcela Price real que será paga considerando ajuste final
            const currentPmtPrice = amort + interest;

            tablePriceBody.innerHTML += `
                <tr>
                    <td>${k}</td>
                    <td>${formatCurrency(currentPmtPrice)}</td>
                    <td>${formatCurrency(interest)}</td>
                    <td>${formatCurrency(amort)}</td>
                    <td>${formatCurrency(balancePrice)}</td>
                </tr>
            `;
        }

        // Mostra a seção de tabelas
        tablesSection.style.display = 'block';
        
        // Rola até as tabelas
        setTimeout(() => {
            tablesSection.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });
});
