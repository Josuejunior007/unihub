package br.edu.unit.unihub.domain;

/** Validação dos dígitos verificadores do CPF (RN16). */
public final class CpfValidator {

    private CpfValidator() {
    }

    public static String normalizar(String cpf) {
        return cpf == null ? "" : cpf.replaceAll("\\D", "");
    }

    public static boolean valido(String cpf) {
        String digitos = normalizar(cpf);
        if (digitos.length() != 11 || digitos.chars().distinct().count() == 1) {
            return false;
        }
        int d1 = digito(digitos.substring(0, 9), 10);
        int d2 = digito(digitos.substring(0, 9) + d1, 11);
        return digitos.charAt(9) == Character.forDigit(d1, 10)
                && digitos.charAt(10) == Character.forDigit(d2, 10);
    }

    public static String mascarar(String cpf) {
        String digitos = normalizar(cpf);
        if (digitos.length() != 11) {
            return "***";
        }
        return "***.***.***-" + digitos.substring(9);
    }

    private static int digito(String base, int pesoInicial) {
        int soma = 0;
        for (int i = 0; i < base.length(); i++) {
            soma += Character.getNumericValue(base.charAt(i)) * (pesoInicial - i);
        }
        int resto = (soma * 10) % 11;
        return resto == 10 ? 0 : resto;
    }
}
