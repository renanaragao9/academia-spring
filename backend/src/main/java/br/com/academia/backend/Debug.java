package br.com.academia.backend;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import org.hibernate.Hibernate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * dd() e dump() no estilo do Laravel. Somente para depuração local.
 *
 * dd(a, b)   imprime no terminal, devolve na resposta (HTTP 418) e para a requisição.
 * dump(a, b) só imprime no terminal e continua.
 *
 * Exemplo de uso em um controller ou service:
 *
 * <pre>
 * import br.com.academia.backend.Debug; // uma vez por arquivo
 *
 * public ResponseEntity&lt;MuscleGroupResponse&gt; store(MuscleGroupRequest muscleGroupRequest) {
 *     Debug.dd(muscleGroupRequest);                       // mostra e para
 *     Debug.dump("chegou no store", muscleGroupRequest);  // mostra e continua
 *     ...
 * }
 * </pre>
 *
 * Sem import: br.com.academia.backend.Debug.dd(valor);
 * Só dd():    import static br.com.academia.backend.Debug.dd;
 *
 * Atenção: dentro de @Transactional o dd() provoca rollback.
 * Remova as chamadas antes do commit.
 */
public final class Debug {

	private static final int MAX_DEPTH = 6;

	private Debug() {
	}

	public static void dd(Object... values) {
		List<Object> tree = tree(values);
		print(tree);
		throw new Dump(tree);
	}

	public static void dump(Object... values) {
		print(tree(values));
	}

	private static List<Object> tree(Object[] values) {
		List<Object> tree = new ArrayList<>();
		// dd(null) chega como array nulo.
		for (Object value : values == null ? new Object[] { null } : values) {
			tree.add(normalize(value, 0, Collections.newSetFromMap(new IdentityHashMap<>())));
		}
		return tree;
	}

	/** Transforma qualquer valor em Map, List, texto, número, booleano ou null. */
	private static Object normalize(Object value, int depth, Set<Object> ancestors) {
		if (value == null || value instanceof Number || value instanceof Boolean) {
			return value;
		}
		// Não dispara consulta: relação lazy não carregada aparece como tal.
		if (!Hibernate.isInitialized(value)) {
			return "(não carregado)";
		}
		Object target = Hibernate.unproxy(value);

		if (target instanceof Optional<?> optional) {
			return normalize(optional.orElse(null), depth, ancestors);
		}

		boolean container = target instanceof Map<?, ?> || target instanceof Iterable<?> || target instanceof Object[];
		if (!container && (target instanceof Enum<?> || !target.getClass().getName().startsWith("br.com.academia."))) {
			return String.valueOf(target);
		}
		if (depth >= MAX_DEPTH) {
			return "(profundidade máxima)";
		}
		if (!ancestors.add(target)) {
			return "(referência circular)";
		}

		try {
			if (target instanceof Map<?, ?> map) {
				Map<String, Object> result = new LinkedHashMap<>();
				map.forEach((key, item) -> result.put(String.valueOf(key), field(String.valueOf(key), item, depth, ancestors)));
				return result;
			}
			Object items = target instanceof Object[] array ? Arrays.asList(array) : target;
			if (items instanceof Iterable<?> iterable) {
				List<Object> result = new ArrayList<>();
				iterable.forEach(item -> result.add(normalize(item, depth + 1, ancestors)));
				return result;
			}
			return fields(target, depth, ancestors);
		} finally {
			ancestors.remove(target);
		}
	}

	private static Map<String, Object> fields(Object target, int depth, Set<Object> ancestors) {
		Map<String, Object> result = new LinkedHashMap<>();
		result.put("@class", target.getClass().getSimpleName());

		for (Class<?> type = target.getClass(); type != Object.class && type != Record.class; type = type.getSuperclass()) {
			for (Field field : type.getDeclaredFields()) {
				if (Modifier.isStatic(field.getModifiers()) || field.isSynthetic()) {
					continue;
				}
				try {
					field.setAccessible(true);
					result.put(field.getName(), field(field.getName(), field.get(target), depth, ancestors));
				} catch (ReflectiveOperationException | RuntimeException e) {
					result.put(field.getName(), "(inacessível)");
				}
			}
		}
		return result;
	}

	private static Object field(String name, Object value, int depth, Set<Object> ancestors) {
		String lower = name.toLowerCase();
		if (value != null && (lower.contains("password") || lower.contains("token"))) {
			return "(oculto)";
		}
		return normalize(value, depth + 1, ancestors);
	}

	private static void print(List<Object> tree) {
		StackWalker.StackFrame caller = StackWalker.getInstance()
				.walk(frames -> frames.filter(frame -> !frame.getClassName().equals(Debug.class.getName())).findFirst())
				.orElseThrow();

		StringBuilder out = new StringBuilder(">>> " + caller.getFileName() + ":" + caller.getLineNumber() + "\n");
		for (Object value : tree) {
			write(out, value, "");
			out.append('\n');
		}
		System.out.print(out);
	}

	private static void write(StringBuilder out, Object value, String indent) {
		String inner = indent + "  ";
		if (value instanceof Map<?, ?> map) {
			out.append("{\n");
			map.forEach((key, item) -> {
				out.append(inner).append(key).append(": ");
				write(out, item, inner);
				out.append('\n');
			});
			out.append(indent).append('}');
		} else if (value instanceof List<?> list) {
			out.append('[').append(list.size()).append("\n");
			for (Object item : list) {
				out.append(inner);
				write(out, item, inner);
				out.append('\n');
			}
			out.append(indent).append(']');
		} else {
			out.append(value);
		}
	}

	static final class Dump extends RuntimeException {

		private final transient List<Object> values;

		private Dump(List<Object> values) {
			super("dd()", null, false, false);
			this.values = values;
		}
	}

	@RestControllerAdvice
	static class DumpHandler {

		@ExceptionHandler(Dump.class)
		ResponseEntity<List<Object>> dump(Dump dump) {
			return ResponseEntity.status(HttpStatus.I_AM_A_TEAPOT).body(dump.values);
		}
	}
}
