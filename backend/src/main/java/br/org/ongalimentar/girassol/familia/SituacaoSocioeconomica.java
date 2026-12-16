package br.org.ongalimentar.girassol.familia;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "situacoes_socioeconomicas")
public class SituacaoSocioeconomica {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String profissao;
	@Enumerated(EnumType.STRING)
	private TipoMoradia tipoMoradia;
	@Enumerated(EnumType.STRING)
	private Renda renda;
	private String beneficio;
	private Boolean acessoAlimentacao;
	@Enumerated(EnumType.STRING)
	private Escolaridade escolaridade;
	@Enumerated(EnumType.STRING)
	private SituacaoEmprego situacaoEmprego;
	private String formacao;

	@OneToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "familia_id", nullable = false, unique = true)
	private Familia familia;

	public SituacaoSocioeconomica() {
	}

	public Long getId() {
		return id;
	}

	public String getProfissao() {
		return profissao;
	}

	public void setProfissao(String profissao) {
		this.profissao = profissao;
	}

	public TipoMoradia getTipoMoradia() { return tipoMoradia; }

	public void setTipoMoradia(TipoMoradia tipoMoradia) { this.tipoMoradia = tipoMoradia; }

	public Renda getRenda() {
		return renda;
	}

	public void setRenda(Renda renda) { this.renda = renda; }

	public String getBeneficio() {
		return beneficio;
	}

	public void setBeneficio(String beneficio) {
		this.beneficio = beneficio;
	}

	public Boolean getAcessoAlimentacao() {
		return acessoAlimentacao;
	}

	public void setAcessoAlimentacao(Boolean acessoAlimentacao) {
		this.acessoAlimentacao = acessoAlimentacao;
	}

	public Familia getFamilia() {
		return familia;
	}

	public void setFamilia(Familia familia) {
		this.familia = familia;
		if (familia != null && familia.getSituacaoSocioeconomica() != this) {
			familia.setSituacaoSocioeconomica(this);
		}
	}

	public Escolaridade getEscolaridade() {
    	return escolaridade;
	}

	public void setEscolaridade(Escolaridade escolaridade) {
		this.escolaridade = escolaridade;
	}

	public SituacaoEmprego getSituacaoEmprego() {
		return situacaoEmprego;
	}

	public void setSituacaoEmprego(SituacaoEmprego situacaoEmprego) {
		this.situacaoEmprego = situacaoEmprego;
	}

	public String getFormacao() {
		return formacao;
	}

	public void setFormacao(String formacao) {
		this.formacao = formacao;
	}
}
