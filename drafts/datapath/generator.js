function makeFullString(binaryStr, length) {
  while (binaryStr.length < length) {
    binaryStr = "0" + binaryStr;
  }
  return binaryStr;
}

function caseGenerator() {
  finalOutput = "";
  for (i = 0; i < 32; i++) {
    const bin = (i >>> 0).toString(2);
    finalOutput += `when "${bin}" => z <= in${i}\n`;
  }
  return finalOutput;
}

function decoderGenerator() {
  let finalOutput = "";
  for (i = 0; i < 32; i++) {
    const bin = makeFullString((i >>> 0).toString(2), 6);
    let caseStatement = "";
    for (j = 0; j < bin.length; j++) {
      if (j != 0) caseStatement += "and ";
      switch (bin[j]) {
        case '0':
          caseStatement += `not(s(${5 - j})) `;
          break;
        case '1':
          caseStatement += `s(${5 - j}) `;
      }
    }
    finalOutput += `z${i} <= ${caseStatement};\n`;
  }
  return finalOutput;
}

function registerInputGenerator(prefix, postfix) {
  let finalOutput = "";
  for (i = 0; i < 32; i++) {
    finalOutput += `${prefix}${i}${postfix || ''},`;
  }
  return finalOutput;
}

function registerGenerator() {
  let finalOutput = '';
  for (i = 0; i < 32; i++) {
    const bin = makeFullString((i >>> 0).toString(2), 5);
    finalOutput +=
      `reg${bin}: reg16 port map(
      D => data_src_mux_out,
      load0 => load_reg${i},
      load1 => load_enabled,
      Clk => Clk,
      Q => reg${i}_q 
    );
    `
  }
  return finalOutput;
}

function muxPortMapper(addressSrc, outSrc) {
  let finalOutput = '';
  for (i = 0; i < 6; i++) {
    finalOutput += `s(${i}) => ${addressSrc}(${i}),\n`
  }
  for (i = 0; i < 32; i++) {
    finalOutput += `in${i} => reg${i}_q,\n`
  }
  finalOutput += `z=> ${outSrc}`;
  return finalOutput;
}

function decoderPortMapper() {
  let finalOutput = '';
  for (i = 0; i < 6; i++) {
    finalOutput += `s(${i}) => dest_d(${i}),\n`
  }
  for (i = 0; i < 32; i++) {
    finalOutput += `z${i} => load_reg${i},\n`
  }
  return finalOutput;
}

function rippleGenerator() {
  let finalOutput = '';
  for (i = 0; i < 32; i++) {
    finalOutput +=
      `Bit${i}: full_adder
        port map(b(${i}), a(${i}), c(${i}), s(${i}), c(${i + 1}));\n
    `
  }
  return finalOutput;
}

function inputParserGenerator() {
  let finalOutput = '';
  for (i = 0; i < 32; i++) {
    finalOutput +=
      `mux${makeFullString((i >>> 0).toString(2), 5)}: mux2_1bit port map(
        s => b(${i}),
        in_0 => s_in(0),
        in_1 => s_in(1),
        z => y(${i})
      );\n`
  }
  return finalOutput;
}

function shifterGenerator() {
  let finalOutput = '';
  for (i = 0; i < 32; i++) {
    finalOutput +=
      `mux3_1_${i}: mux3_1 port map(
        in0 => b(${i}),
        in1 => b(${i + 1}),
        in2 => b(${i - 1}),
        s => s,
        z => h(${i})
      );\n`
  }
  return finalOutput;
}

function zGenerator() {
  let finalOutput = '';
  for (i = 31; i >= 0; i--) {
    if (i != 31) finalOutput += 'or ';
    finalOutput += `final_signal(${i}) `
  }
  return finalOutput;
}

console.log(zGenerator());