"""Genera data/ejercicios.json (la enciclopedia de Gym Trainer) y lo valida.

Uso:  python scripts/ejercicios.py           # valida y escribe
      python scripts/ejercicios.py --revisar # solo valida (código 1 si hay errores)

Cada ejercicio: id, nombre, equipo, patron, musculos (el primero es el principal), nivel (1 principiante,
2 intermedio, 3 avanzado), frase, pasos, errores, variante y, si hace falta, seguridad. Textos originales.
El patrón de movimiento decide el dibujo (assets/figuras.js) y cómo lo usa el generador de programas
(assets/programa.js): sentadilla, bisagra, zancada, empuje-h, empuje-v, tiron-h, tiron-v, core, aislamiento.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

EQUIPOS = {
    'sin': {'nombre': 'Peso corporal', 'zona': 'Zona libre', 'descripcion': 'Sin nada: tu cuerpo, el suelo y, como mucho, una silla o un banco.'},
    'ligas': {'nombre': 'Ligas', 'zona': 'Zona de ligas', 'descripcion': 'Bandas elásticas: ligeras, baratas y fáciles de llevar a cualquier parte.'},
    'mancuernas': {'nombre': 'Mancuernas', 'zona': 'Zona de pesos libres', 'descripcion': 'Un par de mancuernas (y un banco si lo tienes) dan para entrenar todo el cuerpo.'},
    'maquina': {'nombre': 'Máquinas', 'zona': 'Sala de máquinas', 'descripcion': 'Máquinas guiadas y poleas del gimnasio: recorrido fijo y carga fácil de ajustar.'},
}
PATRONES = {
    'sentadilla': 'Sentadilla', 'bisagra': 'Bisagra de cadera', 'zancada': 'Zancada (una pierna)',
    'empuje-h': 'Empuje horizontal', 'empuje-v': 'Empuje vertical', 'tiron-h': 'Tirón horizontal',
    'tiron-v': 'Tirón vertical', 'core': 'Core (tronco)', 'aislamiento': 'Aislamiento',
}
MUSCULOS = ['cuádriceps', 'glúteos', 'isquiotibiales', 'gemelos', 'pecho', 'espalda', 'hombros', 'bíceps',
            'tríceps', 'core', 'antebrazos']


def e(id_, nombre, equipo, patron, musculos, nivel, frase, pasos, errores, variante, seguridad=''):
    d = {'id': id_, 'nombre': nombre, 'equipo': equipo, 'patron': patron, 'musculos': musculos, 'nivel': nivel,
         'frase': frase, 'pasos': pasos, 'errores': errores, 'variante': variante}
    if seguridad:
        d['seguridad'] = seguridad
    return d


EJERCICIOS = [
    # ── Peso corporal ──
    e('sentadilla', 'Sentadilla', 'sin', 'sentadilla', ['cuádriceps', 'glúteos', 'core'], 1,
      'La base de todo: bajar y subir como si te sentaras en una silla invisible.',
      ['Pies a la anchura de los hombros, puntas un poco hacia fuera.',
       'Lleva la cadera atrás y abajo a la vez que doblas las rodillas, con el pecho alto.',
       'Baja hasta que los muslos queden paralelos al suelo o hasta donde mantengas la espalda neutra.',
       'Empuja el suelo con todo el pie para subir.'],
      ['Las rodillas se van hacia dentro: empújalas en la dirección de las puntas.',
       'Levantar los talones: el peso va repartido en todo el pie.'],
      'Más fácil: siéntate de verdad en una silla y levántate. Más difícil: pausa de 3 segundos abajo.'),
    e('zancada-atras', 'Zancada hacia atrás', 'sin', 'zancada', ['cuádriceps', 'glúteos'], 1,
      'Un paso atrás y abajo: trabaja cada pierna por separado y mejora el equilibrio.',
      ['De pie, da un paso largo hacia atrás apoyando la punta del pie.',
       'Baja hasta que la rodilla de atrás casi toque el suelo, con el tronco recto.',
       'Empuja con el talón de la pierna de delante para volver a la posición inicial.'],
      ['Paso demasiado corto: la rodilla delantera se adelanta mucho y molesta.',
       'Inclinar el tronco hacia delante y perder el equilibrio.'],
      'Más difícil: zancada caminando hacia delante.'),
    e('puente-gluteo', 'Puente de glúteo', 'sin', 'bisagra', ['glúteos', 'isquiotibiales', 'core'], 1,
      'Tumbado boca arriba, sube la cadera apretando los glúteos: ideal para empezar.',
      ['Boca arriba, rodillas dobladas y pies apoyados cerca del cuerpo.',
       'Aprieta los glúteos y sube la cadera hasta alinear rodillas, cadera y hombros.',
       'Mantén un segundo arriba y baja despacio.'],
      ['Arquear la zona lumbar en lugar de subir con los glúteos.',
       'Apoyar el peso en las puntas de los pies.'],
      'Más difícil: a una pierna, con la otra estirada.'),
    e('flexiones', 'Flexiones', 'sin', 'empuje-h', ['pecho', 'tríceps', 'hombros', 'core'], 2,
      'El clásico empuje en el suelo: pecho, tríceps y un tronco firme como una tabla.',
      ['Manos algo más abiertas que los hombros, cuerpo recto de la cabeza a los talones.',
       'Baja el pecho hacia el suelo con los codos a unos 45° del cuerpo.',
       'Empuja el suelo hasta estirar los brazos sin perder la línea del cuerpo.'],
      ['Dejar caer la cadera o subirla en pico.',
       'Abrir los codos en cruz: carga de más los hombros.'],
      'Más fácil: con las rodillas apoyadas o con las manos en un banco (flexión inclinada).'),
    e('flexion-inclinada', 'Flexión inclinada', 'sin', 'empuje-h', ['pecho', 'tríceps', 'hombros'], 1,
      'Flexión con las manos en un banco o una mesa: el primer paso hacia la flexión completa.',
      ['Apoya las manos en un banco estable, algo más abiertas que los hombros.',
       'Retrasa los pies hasta que el cuerpo forme una línea recta.',
       'Baja el pecho hasta el borde y empuja para subir.'],
      ['Usar un apoyo que se mueve o resbala.', 'Mirar hacia arriba y doblar el cuello.'],
      'Cuanto más bajo el apoyo, más difícil: progresa hasta el suelo.'),
    e('fondos-silla', 'Fondos en silla', 'sin', 'empuje-v', ['tríceps', 'pecho', 'hombros'], 2,
      'Con las manos en el borde de una silla, baja y sube el cuerpo doblando los codos.',
      ['Siéntate en el borde de una silla firme y apoya las manos junto a la cadera.',
       'Adelanta la cadera fuera del asiento con las piernas dobladas.',
       'Dobla los codos hacia atrás hasta unos 90° y empuja para subir.'],
      ['Bajar demasiado: tensa la parte delantera del hombro.',
       'Abrir los codos hacia los lados.'],
      'Más difícil: piernas estiradas.', 'Si te molesta el hombro, cámbialo por flexiones inclinadas.'),
    e('plancha', 'Plancha', 'sin', 'core', ['core', 'hombros'], 1,
      'Aguantar el cuerpo recto sobre antebrazos y puntas: el tronco trabaja sin moverse.',
      ['Antebrazos en el suelo con los codos bajo los hombros.',
       'Estira las piernas y apoya las puntas; aprieta glúteos y abdomen.',
       'Respira con normalidad y aguanta el tiempo marcado.'],
      ['Cadera hundida (carga la zona lumbar).', 'Contener la respiración.'],
      'Más fácil: con las rodillas apoyadas. Más difícil: levanta un pie unos segundos.'),
    e('plancha-lateral', 'Plancha lateral', 'sin', 'core', ['core', 'glúteos'], 2,
      'De lado sobre un antebrazo: refuerza los oblicuos y la estabilidad de la cadera.',
      ['Túmbate de lado con el codo bajo el hombro y las piernas estiradas.',
       'Sube la cadera hasta alinear tobillos, cadera y cabeza.',
       'Aguanta y cambia de lado.'],
      ['Dejar que la cadera caiga hacia atrás.', 'Hundir el hombro de apoyo.'],
      'Más fácil: con la rodilla de abajo apoyada.'),
    e('dead-bug', 'Bicho muerto', 'sin', 'core', ['core'], 1,
      'Boca arriba, alarga brazo y pierna contrarios sin despegar la espalda del suelo.',
      ['Boca arriba, brazos hacia el techo y rodillas dobladas a 90° sobre la cadera.',
       'Pega la zona lumbar al suelo.',
       'Estira a la vez un brazo hacia atrás y la pierna contraria hacia delante, y vuelve.',
       'Alterna lados despacio.'],
      ['Arquear la espalda al estirar la pierna.', 'Hacerlo deprisa: aquí manda el control.'],
      'Más fácil: mueve solo las piernas.'),
    e('superman', 'Superman', 'sin', 'aislamiento', ['espalda', 'glúteos'], 1,
      'Boca abajo, despega a la vez brazos y piernas: para la musculatura de la espalda.',
      ['Boca abajo con los brazos estirados por delante.',
       'Levanta a la vez brazos, pecho y piernas unos centímetros.',
       'Mantén dos segundos y baja con control.'],
      ['Echar la cabeza atrás: mira al suelo.', 'Subir con impulso.'],
      'Más fácil: alterna brazo y pierna contrarios.'),
    e('escaladores', 'Escaladores', 'sin', 'core', ['core', 'hombros', 'cuádriceps'], 2,
      'En posición de flexión, lleva las rodillas al pecho por turnos a buen ritmo.',
      ['Colócate en posición alta de flexión, manos bajo los hombros.',
       'Lleva una rodilla hacia el pecho y vuelve mientras llevas la otra.',
       'Mantén la cadera baja y estable.'],
      ['Subir la cadera para ir más rápido.', 'Apoyar el peso atrás en lugar de sobre las manos.'],
      'Más fácil: despacio, con las manos en un banco.'),
    e('bulgara', 'Sentadilla búlgara', 'sin', 'zancada', ['cuádriceps', 'glúteos'], 3,
      'Zancada con el pie de atrás sobre un banco: muy exigente para cada pierna.',
      ['De espaldas a un banco, apoya en él el empeine de un pie.',
       'Adelanta el otro pie lo suficiente para bajar en vertical.',
       'Baja hasta que el muslo delantero quede paralelo y empuja para subir.'],
      ['Pie delantero demasiado cerca del banco.', 'Rebotar abajo.'],
      'Más difícil: con mancuernas en las manos.'),

    # ── Ligas ──
    e('sentadilla-liga', 'Sentadilla con liga', 'ligas', 'sentadilla', ['cuádriceps', 'glúteos'], 1,
      'Pisando la liga y sujetándola a la altura de los hombros: la resistencia crece al subir.',
      ['Pisa la liga con los pies a la anchura de los hombros.',
       'Sujeta los extremos a la altura de los hombros con los codos delante.',
       'Haz la sentadilla manteniendo la liga tensa durante todo el recorrido.'],
      ['Dejar que la liga tire de los hombros hacia delante.', 'Rodillas hacia dentro.'],
      'Más difícil: liga más dura o pausa abajo.'),
    e('peso-muerto-rumano-liga', 'Peso muerto rumano con liga', 'ligas', 'bisagra', ['isquiotibiales', 'glúteos', 'espalda'], 1,
      'Bisagra de cadera pisando la liga: enseña a mover la cadera sin doblar la espalda.',
      ['Pisa la liga con los pies a la anchura de la cadera y sujétala con las manos.',
       'Con las rodillas un poco flexionadas, lleva la cadera atrás y baja el tronco con la espalda recta.',
       'Cuando notes tensión detrás de los muslos, sube empujando la cadera hacia delante.'],
      ['Redondear la espalda para bajar más.', 'Convertirlo en una sentadilla doblando mucho las rodillas.'],
      'Más difícil: a una pierna.'),
    e('remo-liga', 'Remo con liga', 'ligas', 'tiron-h', ['espalda', 'bíceps'], 1,
      'Sentado con la liga en los pies, tira hacia el abdomen juntando las escápulas.',
      ['Siéntate con las piernas estiradas y pasa la liga por las plantas.',
       'Con la espalda recta, tira de los extremos hacia el abdomen.',
       'Junta las escápulas al final y vuelve despacio.'],
      ['Tirar echando el cuerpo atrás.', 'Subir los hombros hacia las orejas.'],
      'También de pie, con la liga anclada a una puerta.'),
    e('jalon-liga', 'Jalón con liga', 'ligas', 'tiron-v', ['espalda', 'bíceps'], 1,
      'Con la liga anclada arriba, tira hacia el pecho como en la máquina de jalón.',
      ['Ancla la liga en lo alto de una puerta y arrodíllate de cara a ella.',
       'Sujeta los extremos con los brazos estirados por encima de la cabeza.',
       'Lleva los codos hacia abajo y atrás hasta la altura del pecho.'],
      ['Tirar solo con los brazos sin bajar las escápulas.', 'Arquear mucho la espalda.'],
      'Sin anclaje: estira la liga por encima de la cabeza separando las manos (jalón abierto).'),
    e('press-pecho-liga', 'Press de pecho con liga', 'ligas', 'empuje-h', ['pecho', 'tríceps', 'hombros'], 1,
      'La liga por la espalda y empujar hacia delante: un press de banca de pie.',
      ['Pasa la liga por la espalda a la altura de las axilas y sujeta los extremos.',
       'Con un pie adelantado, empuja las manos hacia delante hasta estirar los brazos.',
       'Vuelve despacio hasta tener las manos junto al pecho.'],
      ['Encoger los hombros.', 'Dejar que la liga devuelva los brazos de golpe.'],
      'Más difícil: liga doble o flexiones con la liga por la espalda.'),
    e('press-hombro-liga', 'Press de hombros con liga', 'ligas', 'empuje-v', ['hombros', 'tríceps'], 1,
      'Pisando la liga, empuja las manos por encima de la cabeza.',
      ['Pisa la liga y sube los extremos hasta los hombros.',
       'Empuja hacia arriba hasta estirar los brazos sin arquear la espalda.',
       'Baja con control.'],
      ['Arquear la zona lumbar para empujar.', 'Echar la cabeza adelante.'],
      'Más fácil: sentado, alternando brazos.'),
    e('face-pull-liga', 'Face pull con liga', 'ligas', 'tiron-h', ['hombros', 'espalda'], 2,
      'Tirar de la liga hacia la cara abriendo las manos: para la parte de atrás del hombro.',
      ['Ancla la liga a la altura de la cara y sujétala con las palmas hacia abajo.',
       'Tira hacia la cara separando las manos y llevando los codos altos.',
       'Termina con las manos a los lados de la cabeza y vuelve.'],
      ['Bajar los codos y convertirlo en un remo.', 'Usar una liga tan dura que haya que tirar con el cuerpo.'],
      'Sin anclaje: separa la liga delante del pecho con los brazos estirados (pull-apart).'),
    e('pallof-liga', 'Press Pallof', 'ligas', 'core', ['core'], 2,
      'Resistir el giro: la liga tira de lado y el tronco no se deja llevar.',
      ['Ancla la liga a la altura del pecho y ponte de lado a ella.',
       'Sujeta la liga con las dos manos junto al pecho.',
       'Estira los brazos hacia delante sin dejar que el tronco gire, aguanta y vuelve.'],
      ['Girar la cadera hacia el anclaje.', 'Ponerse demasiado cerca: sin tensión no hay ejercicio.'],
      'Más difícil: de rodillas o con un pie delante del otro.'),
    e('curl-liga', 'Curl de bíceps con liga', 'ligas', 'aislamiento', ['bíceps', 'antebrazos'], 1,
      'Pisando la liga, dobla los codos para subir las manos.',
      ['Pisa la liga y sujeta los extremos con las palmas hacia delante.',
       'Con los codos pegados al cuerpo, sube las manos hacia los hombros.',
       'Baja despacio.'],
      ['Mover los codos hacia delante.', 'Balancear el cuerpo.'],
      'Variante martillo: palmas mirándose.'),
    e('triceps-liga', 'Extensión de tríceps con liga', 'ligas', 'aislamiento', ['tríceps'], 1,
      'Con la liga anclada arriba, estira los codos hacia abajo.',
      ['Ancla la liga arriba y sujétala con los codos doblados junto al cuerpo.',
       'Estira los codos hasta tener los brazos rectos.',
       'Vuelve sin despegar los codos del cuerpo.'],
      ['Separar los codos del cuerpo.', 'Inclinarse para empujar con el tronco.'],
      'Sin anclaje: pisa la liga y estira los brazos por encima de la cabeza.'),
    e('monster-walk', 'Paso lateral con liga', 'ligas', 'aislamiento', ['glúteos'], 1,
      'Liga en las rodillas o tobillos y pasos laterales: activa el glúteo medio.',
      ['Coloca una minibanda por encima de las rodillas o en los tobillos.',
       'Semiflexiona rodillas y cadera.',
       'Da pasos laterales cortos sin dejar que los pies se junten del todo.'],
      ['Balancear el tronco a cada paso.', 'Dejar que las rodillas se vayan hacia dentro.'],
      'Más difícil: banda en los tobillos o en los pies.'),
    e('puente-liga', 'Puente con liga', 'ligas', 'bisagra', ['glúteos', 'isquiotibiales'], 1,
      'Puente de glúteo con una minibanda en las rodillas, empujándolas hacia fuera.',
      ['Boca arriba con una minibanda sobre las rodillas.',
       'Empuja las rodillas hacia fuera contra la banda.',
       'Sube la cadera apretando glúteos y baja despacio.'],
      ['Dejar que la banda junte las rodillas.', 'Arquear la zona lumbar.'],
      'Más difícil: con la espalda en un banco (hip thrust).'),

    # ── Mancuernas ──
    e('goblet', 'Sentadilla goblet', 'mancuernas', 'sentadilla', ['cuádriceps', 'glúteos', 'core'], 1,
      'Sentadilla con una mancuerna sujeta contra el pecho: ayuda a mantener el tronco erguido.',
      ['Sujeta una mancuerna en vertical contra el pecho, por un extremo.',
       'Baja en sentadilla con los codos entre las rodillas.',
       'Sube empujando el suelo con todo el pie.'],
      ['Separar la mancuerna del pecho.', 'Redondear la espalda abajo.'],
      'Más difícil: pausa de 2 segundos abajo.'),
    e('rumano-mancuernas', 'Peso muerto rumano con mancuernas', 'mancuernas', 'bisagra', ['isquiotibiales', 'glúteos', 'espalda'], 2,
      'Bajar las mancuernas pegadas a las piernas llevando la cadera atrás.',
      ['De pie con una mancuerna en cada mano delante de los muslos.',
       'Rodillas un poco flexionadas: lleva la cadera atrás y baja las mancuernas rozando las piernas.',
       'Cuando la espalda vaya a dejar de estar recta, sube llevando la cadera adelante.'],
      ['Redondear la espalda.', 'Separar las mancuernas de las piernas.'],
      'Más difícil: a una pierna.', 'Empieza ligero: la técnica va antes que el peso.'),
    e('zancada-mancuernas', 'Zancada con mancuernas', 'mancuernas', 'zancada', ['cuádriceps', 'glúteos'], 2,
      'Zancadas con una mancuerna en cada mano: fuerza y equilibrio en cada pierna.',
      ['De pie con las mancuernas a los lados.',
       'Da un paso adelante y baja hasta que la rodilla de atrás casi toque el suelo.',
       'Empuja con la pierna delantera para volver.'],
      ['Paso corto.', 'Tronco inclinado hacia delante.'],
      'Más fácil: zancada hacia atrás.'),
    e('press-banca-mancuernas', 'Press de banca con mancuernas', 'mancuernas', 'empuje-h', ['pecho', 'tríceps', 'hombros'], 2,
      'Tumbado en un banco, empuja las mancuernas hacia arriba.',
      ['Túmbate en el banco con las mancuernas a la altura del pecho.',
       'Empuja hacia arriba hasta casi estirar los brazos.',
       'Baja con control hasta que los codos queden algo por debajo del banco.'],
      ['Codos en cruz a 90°.', 'Despegar la cadera del banco.'],
      'Sin banco: en el suelo (floor press).'),
    e('press-inclinado-mancuernas', 'Press inclinado con mancuernas', 'mancuernas', 'empuje-h', ['pecho', 'hombros', 'tríceps'], 2,
      'Press en un banco inclinado: más trabajo para la parte alta del pecho.',
      ['Ajusta el banco a unos 30°.',
       'Empuja las mancuernas desde los hombros hacia arriba.',
       'Baja despacio.'],
      ['Inclinar demasiado el banco (pasa a ser un press de hombros).', 'Chocar las mancuernas arriba.'],
      'Más fácil: con menos inclinación.'),
    e('press-militar-mancuernas', 'Press de hombros con mancuernas', 'mancuernas', 'empuje-v', ['hombros', 'tríceps'], 2,
      'Sentado o de pie, empuja las mancuernas por encima de la cabeza.',
      ['Mancuernas a la altura de los hombros, palmas hacia delante.',
       'Empuja hacia arriba hasta estirar los brazos.',
       'Baja hasta la altura de las orejas.'],
      ['Arquear la espalda.', 'Bajar demasiado rápido.'],
      'Más fácil: alternando brazos.'),
    e('remo-mancuerna', 'Remo a una mano', 'mancuernas', 'tiron-h', ['espalda', 'bíceps'], 1,
      'Apoyado en un banco, sube la mancuerna hacia la cadera.',
      ['Apoya mano y rodilla en un banco con la espalda recta.',
       'Con la otra mano, tira de la mancuerna hacia la cadera.',
       'Baja hasta estirar el brazo.'],
      ['Girar el tronco para subir.', 'Tirar hacia el hombro en vez de hacia la cadera.'],
      'Sin banco: apoya la mano en una silla.'),
    e('elevaciones-laterales', 'Elevaciones laterales', 'mancuernas', 'aislamiento', ['hombros'], 1,
      'Subir las mancuernas hacia los lados hasta la altura de los hombros.',
      ['De pie con las mancuernas a los lados y los codos un poco doblados.',
       'Sube los brazos hacia los lados hasta la altura de los hombros.',
       'Baja despacio.'],
      ['Usar demasiado peso y balancearse.', 'Encoger los hombros.'],
      'Más fácil: un brazo cada vez apoyándote en algo.'),
    e('curl-mancuernas', 'Curl de bíceps', 'mancuernas', 'aislamiento', ['bíceps', 'antebrazos'], 1,
      'Doblar los codos para subir las mancuernas.',
      ['De pie con las mancuernas a los lados, palmas hacia delante.',
       'Con los codos pegados, sube las mancuernas.',
       'Baja hasta estirar los brazos.'],
      ['Balancear el cuerpo.', 'Adelantar los codos.'],
      'Variante martillo: palmas mirándose.'),
    e('triceps-mancuerna', 'Extensión de tríceps por encima', 'mancuernas', 'aislamiento', ['tríceps'], 1,
      'Una mancuerna con las dos manos detrás de la cabeza: estira los codos.',
      ['Sujeta una mancuerna con ambas manos por encima de la cabeza.',
       'Dobla los codos para bajarla detrás de la cabeza.',
       'Estira los brazos para subirla.'],
      ['Abrir mucho los codos.', 'Arquear la espalda.'],
      'Sentado en un banco con respaldo es más estable.'),
    e('hip-thrust-mancuerna', 'Hip thrust con mancuerna', 'mancuernas', 'bisagra', ['glúteos', 'isquiotibiales'], 2,
      'Espalda en un banco y mancuerna sobre la cadera: el ejercicio rey para los glúteos.',
      ['Apoya la parte alta de la espalda en un banco y la mancuerna sobre la cadera.',
       'Pies apoyados, rodillas dobladas.',
       'Sube la cadera hasta alinear el tronco con los muslos y baja.'],
      ['Mirar al techo y arquear la espalda.', 'Pies demasiado lejos.'],
      'Más fácil: puente de glúteo en el suelo.'),
    e('paseo-granjero', 'Paseo del granjero', 'mancuernas', 'core', ['antebrazos', 'core', 'hombros'], 1,
      'Caminar con una mancuerna pesada en cada mano y el tronco firme.',
      ['Coge una mancuerna pesada en cada mano.',
       'Camina con pasos cortos, hombros atrás y abajo.',
       'Recorre la distancia o el tiempo marcado.'],
      ['Inclinarse hacia un lado.', 'Encoger los hombros.'],
      'Más difícil: con una sola mancuerna (el tronco trabaja contra la inclinación).'),

    # ── Máquinas ──
    e('prensa', 'Prensa de piernas', 'maquina', 'sentadilla', ['cuádriceps', 'glúteos'], 1,
      'Empujar la plataforma con las piernas sentado en la máquina.',
      ['Siéntate con la espalda apoyada y los pies en el centro de la plataforma.',
       'Quita los seguros y baja doblando las rodillas hasta unos 90°.',
       'Empuja sin bloquear las rodillas arriba.'],
      ['Despegar la cadera del asiento al bajar.', 'Bloquear las rodillas.'],
      'Pies más altos: más glúteo; más bajos: más cuádriceps.', 'Pon siempre los seguros al terminar.'),
    e('extension-cuadriceps', 'Extensión de cuádriceps', 'maquina', 'aislamiento', ['cuádriceps'], 1,
      'Sentado, estira las rodillas contra el rodillo.',
      ['Ajusta el respaldo para que las rodillas coincidan con el eje de la máquina.',
       'Estira las piernas hasta casi bloquear.',
       'Baja despacio.'],
      ['Subir con impulso.', 'Despegar la cadera del asiento.'],
      'A una pierna para igualar los dos lados.'),
    e('curl-femoral', 'Curl femoral', 'maquina', 'aislamiento', ['isquiotibiales'], 1,
      'Doblar las rodillas contra el rodillo, tumbado o sentado.',
      ['Ajusta la máquina para que la rodilla quede en el eje.',
       'Dobla las rodillas llevando los talones hacia los glúteos.',
       'Vuelve con control.'],
      ['Levantar la cadera.', 'Hacer medio recorrido.'],
      'A una pierna.'),
    e('jalon-polea', 'Jalón al pecho', 'maquina', 'tiron-v', ['espalda', 'bíceps'], 1,
      'Tirar de la barra de la polea alta hacia el pecho.',
      ['Siéntate con los muslos sujetos y agarra la barra algo más abierta que los hombros.',
       'Baja la barra hacia la parte alta del pecho llevando los codos abajo.',
       'Sube con control hasta estirar los brazos.'],
      ['Llevar la barra detrás de la nuca.', 'Echarse muy atrás.'],
      'Agarre estrecho con las palmas hacia ti.'),
    e('remo-polea', 'Remo sentado en polea', 'maquina', 'tiron-h', ['espalda', 'bíceps'], 1,
      'Sentado frente a la polea baja, tira del agarre hacia el abdomen.',
      ['Siéntate con las piernas algo flexionadas y la espalda recta.',
       'Tira del agarre hacia el abdomen juntando las escápulas.',
       'Vuelve estirando los brazos sin encorvarte.'],
      ['Balancear el tronco.', 'Encoger los hombros.'],
      'Con agarre ancho para más parte alta de la espalda.'),
    e('press-pecho-maquina', 'Press de pecho en máquina', 'maquina', 'empuje-h', ['pecho', 'tríceps', 'hombros'], 1,
      'Empujar los agarres hacia delante sentado en la máquina.',
      ['Ajusta el asiento para que los agarres queden a la altura del pecho.',
       'Empuja hasta casi estirar los brazos.',
       'Vuelve despacio.'],
      ['Despegar la espalda del respaldo.', 'Asiento demasiado alto o bajo.'],
      'A un brazo.'),
    e('press-hombro-maquina', 'Press de hombros en máquina', 'maquina', 'empuje-v', ['hombros', 'tríceps'], 1,
      'Empujar los agarres hacia arriba sentado en la máquina.',
      ['Ajusta el asiento: agarres a la altura de los hombros.',
       'Empuja hacia arriba sin bloquear los codos.',
       'Baja con control.'],
      ['Arquear la espalda.', 'Asiento mal ajustado.'],
      'Con mancuernas cuando domines la máquina.'),
    e('aperturas-maquina', 'Aperturas en máquina', 'maquina', 'aislamiento', ['pecho'], 1,
      'Cerrar los brazos delante del pecho con los codos un poco doblados.',
      ['Ajusta el asiento: brazos a la altura del pecho.',
       'Con los codos un poco doblados, junta los agarres delante.',
       'Abre despacio hasta notar estiramiento.'],
      ['Abrir más de la cuenta.', 'Estirar del todo los codos.'],
      'En polea, de pie.'),
    e('hip-thrust-maquina', 'Hip thrust en máquina', 'maquina', 'bisagra', ['glúteos', 'isquiotibiales'], 1,
      'La versión guiada del hip thrust: subir la cadera contra el rodillo o el cinturón.',
      ['Ajusta el respaldo a la altura de las escápulas y coloca el cinturón sobre la cadera.',
       'Sube la cadera apretando glúteos.',
       'Baja con control.'],
      ['Arquear la espalda arriba.', 'Empujar con las puntas.'],
      'Sin máquina: hip thrust con mancuerna.'),
    e('gemelos-maquina', 'Elevación de talones', 'maquina', 'aislamiento', ['gemelos'], 1,
      'Subir y bajar los talones con la carga sobre los hombros o en la prensa.',
      ['Apoya las puntas en el borde de la plataforma.',
       'Sube los talones todo lo que puedas.',
       'Baja hasta notar el estiramiento.'],
      ['Rebotar abajo.', 'Doblar las rodillas para ayudarte.'],
      'Sin máquina: en un escalón, a una pierna.'),
    e('triceps-polea', 'Tríceps en polea', 'maquina', 'aislamiento', ['tríceps'], 1,
      'Estirar los codos tirando de la cuerda de la polea alta hacia abajo.',
      ['Sujeta la cuerda con los codos pegados al cuerpo.',
       'Estira los codos separando un poco la cuerda al final.',
       'Vuelve sin mover los codos.'],
      ['Mover los codos hacia delante.', 'Inclinarse sobre la polea.'],
      'Con barra recta.'),
    e('crunch-polea', 'Crunch en polea', 'maquina', 'core', ['core'], 2,
      'De rodillas frente a la polea alta, enrolla el tronco hacia abajo.',
      ['De rodillas, sujeta la cuerda junto a la cabeza.',
       'Enrolla el tronco llevando los codos hacia los muslos.',
       'Vuelve despacio sin sentarte en los talones.'],
      ['Tirar con los brazos.', 'Mover la cadera en lugar del tronco.'],
      'Más fácil: crunch en el suelo.'),
]


def revisar(lista):
    errores = []
    ids = set()
    for x in lista:
        i = x['id']
        if not re.fullmatch(r'[a-z0-9-]+', i):
            errores.append(f'{i}: id con caracteres no válidos')
        if i in ids:
            errores.append(f'{i}: id repetido')
        ids.add(i)
        if x['equipo'] not in EQUIPOS:
            errores.append(f'{i}: equipo desconocido {x["equipo"]}')
        if x['patron'] not in PATRONES:
            errores.append(f'{i}: patrón desconocido {x["patron"]}')
        if x['nivel'] not in (1, 2, 3):
            errores.append(f'{i}: nivel tiene que ser 1, 2 o 3')
        for m in x['musculos']:
            if m not in MUSCULOS:
                errores.append(f'{i}: músculo desconocido {m}')
        if not 3 <= len(x['pasos']) <= 5:
            errores.append(f'{i}: entre 3 y 5 pasos')
        if len(x['errores']) < 2:
            errores.append(f'{i}: al menos 2 errores comunes')
        if not 40 <= len(x['frase']) <= 110:
            errores.append(f'{i}: frase de {len(x["frase"])} caracteres (40–110)')
    # El generador de programas necesita de cada equipo al menos un ejercicio de los patrones básicos.
    for eq in EQUIPOS:
        pats = {x['patron'] for x in lista if x['equipo'] == eq}
        for p in ['sentadilla', 'bisagra', 'empuje-h', 'core']:
            if p not in pats:
                errores.append(f'{eq}: falta un ejercicio de {p}')
    errores += revisar_medios({x['id'] for x in lista})
    errores += revisar_calentamiento()
    return errores


def revisar_medios(ids):
    """data/medios.json (fotos y vídeos de terceros de las fichas): ejercicio, archivo, licencia, fuente y crédito."""
    ruta = RAIZ / 'data' / 'medios.json'
    if not ruta.exists():
        return []
    m = json.loads(ruta.read_text(encoding='utf-8'))
    errores = []
    for i, lista in m['ejercicios'].items():
        if i not in ids:
            errores.append(f'medios: {i} no es un ejercicio')
        for it in lista:
            if it.get('tipo') not in ('imagen', 'video'):
                errores.append(f'medios {i}: tipo tiene que ser imagen o video')
            if not (RAIZ / it.get('src', '')).is_file():
                errores.append(f'medios {i}: no existe {it.get("src")}')
            if it.get('licencia') not in m['licencias']:
                errores.append(f'medios {i}: licencia desconocida {it.get("licencia")}')
            if it.get('fuente') not in m['fuentes']:
                errores.append(f'medios {i}: fuente desconocida {it.get("fuente")}')
            if not it.get('fuenteUrl', '').startswith('https://') or not it.get('alt'):
                errores.append(f'medios {i}: faltan fuenteUrl (https) o alt')
            if 'autor' not in it:
                errores.append(f'medios {i}: falta autor ("" si la fuente no lo indica)')
    return errores


def revisar_calentamiento():
    """data/calentamiento.json (vídeos de YouTube de calentamiento.html): id válido, sin repetir, con título y autor."""
    errores = []
    vistos = set()
    for v in json.loads((RAIZ / 'data' / 'calentamiento.json').read_text(encoding='utf-8'))['videos']:
        i = v.get('youtubeId', '')
        if not re.fullmatch(r'[\w-]{11}', i):
            errores.append(f'calentamiento: youtubeId no válido {i!r}')
        if i in vistos:
            errores.append(f'calentamiento: vídeo repetido {i}')
        vistos.add(i)
        if not v.get('titulo') or not v.get('autor'):
            errores.append(f'calentamiento {i}: faltan titulo o autor')
    return errores


def main():
    errores = revisar(EJERCICIOS)
    for e_ in errores:
        print('ERROR', e_)
    if errores:
        sys.exit(1)
    if '--revisar' in sys.argv:
        print(f'{len(EJERCICIOS)} ejercicios correctos.')
        return
    datos = {'equipos': EQUIPOS, 'patrones': PATRONES, 'musculos': MUSCULOS, 'ejercicios': EJERCICIOS}
    (RAIZ / 'data').mkdir(exist_ok=True)
    (RAIZ / 'data' / 'ejercicios.json').write_text(json.dumps(datos, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    print(f'{len(EJERCICIOS)} ejercicios escritos en data/ejercicios.json.')


if __name__ == '__main__':
    main()
