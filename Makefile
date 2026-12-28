targets := help doctor dev test check logs benchmark package install uninstall smoke
.PHONY: $(targets)
$(targets):
	@bash scripts/$@.sh
