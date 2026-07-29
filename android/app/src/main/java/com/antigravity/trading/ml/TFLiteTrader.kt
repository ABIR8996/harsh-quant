package com.antigravity.trading.ml

import android.content.Context
import org.tensorflow.lite.Interpreter
import org.tensorflow.lite.gpu.CompatibilityList
import org.tensorflow.lite.gpu.GpuDelegate
import org.tensorflow.lite.nnapi.NnApiDelegate
import java.io.FileInputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.channels.FileChannel

/**
 * HARSH QUANT - TFLITE LOCAL INFERENCE ENGINE
 * Configures GPU Delegate / NNAPI for ultra-low latency mobile inference (<2ms).
 */
class TFLiteTrader(context: Context, modelFileName: String = "antigravity_quant_trader.tflite") {

    private var interpreter: Interpreter? = null
    private var gpuDelegate: GpuDelegate? = null
    private var nnApiDelegate: NnApiDelegate? = null

    init {
        val modelBuffer = loadModelFile(context, modelFileName)
        val options = Interpreter.Options()

        val compatList = CompatibilityList()
        if (compatList.isDelegateSupportedOnThisDevice) {
            // Priority 1: Activate OpenCL/Vulkan GPU Delegate
            val delegateOptions = compatList.bestOptionsForThisDevice
            gpuDelegate = GpuDelegate(delegateOptions)
            options.addDelegate(gpuDelegate)
        } else {
            // Priority 2: Fallback to Android NNAPI (NPU / DSP acceleration)
            nnApiDelegate = NnApiDelegate()
            options.addDelegate(nnApiDelegate)
        }

        options.setNumThreads(4)
        interpreter = Interpreter(modelBuffer, options)
    }

    private fun loadModelFile(context: Context, fileName: String): ByteBuffer {
        val fileDescriptor = context.assets.openFd(fileName)
        val inputStream = FileInputStream(fileDescriptor.fileDescriptor)
        val fileChannel = inputStream.channel
        val startOffset = fileDescriptor.startOffset
        val declaredLength = fileDescriptor.declaredLength
        return fileChannel.map(FileChannel.MapMode.READ_ONLY, startOffset, declaredLength)
    }

    /**
     * Executes real-time inference on 30-period time-series window.
     * Input shape: [1, 30, 8]
     * Returns: Probability score between 0.0 and 1.0 (UP > 0.55 = Buy Signal)
     */
    fun predictDirection(inputWindow: Array<FloatArray>): Float {
        val inputBuffer = ByteBuffer.allocateDirect(1 * 30 * 8 * 4).apply {
            order(ByteOrder.nativeOrder())
            for (t in 0 until 30) {
                for (f in 0 until 8) {
                    putFloat(inputWindow[t][f])
                }
            }
        }
        inputBuffer.rewind()

        val outputBuffer = ByteBuffer.allocateDirect(1 * 4).apply {
            order(ByteOrder.nativeOrder())
        }

        interpreter?.run(inputBuffer, outputBuffer)

        outputBuffer.rewind()
        return outputBuffer.float
    }

    fun close() {
        interpreter?.close()
        gpuDelegate?.close()
        nnApiDelegate?.close()
    }
}
